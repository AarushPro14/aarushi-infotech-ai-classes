import { NextResponse } from "next/server";
import { rexoSystemInstruction } from "@/lib/rexoSystemInstruction";
import { localAnswer, relevantReferences } from "@/lib/rexoKnowledge";

export const runtime = "nodejs";

type Turn = { role: "user" | "model"; parts: { text: string }[] };

function buildConversation(history: unknown, message: string): Turn[] {
  const turns: Turn[] = [];
  for (const entry of (Array.isArray(history) ? history.slice(-12) : [])) {
    if (typeof entry !== "object" || entry === null || !("role" in entry) || !("content" in entry)) continue;
    const role = entry.role === "assistant" ? "model" : entry.role === "user" ? "user" : null;
    if (!role || typeof entry.content !== "string") continue;
    const text = entry.content.trim().slice(0, 3000);
    if (!text || (!turns.length && role === "model")) continue;
    const previous = turns.at(-1);
    if (previous?.role === role) previous.parts[0].text += `\n${text}`;
    else turns.push({ role, parts: [{ text }] });
  }
  const previous = turns.at(-1);
  if (previous?.role === "user") previous.parts[0].text += `\n\n${message}`;
  else turns.push({ role: "user", parts: [{ text: message }] });
  return turns;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Please send a valid question." }, { status: 400 });
  }
  const body = typeof payload === "object" && payload !== null ? payload : {};
  const message = "message" in body && typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return NextResponse.json({ success: false, error: "Please enter a question." }, { status: 400 });
  if (message.length > 1800) return NextResponse.json({ success: false, error: "Please keep your question under 1,800 characters." }, { status: 413 });

  const history = "history" in body ? body.history : undefined;
  // Short, self-contained questions can be answered immediately, even during an outage.
  // Follow-ups use Gemini so their meaning can depend on the conversation.
  const local = (!Array.isArray(history) || history.length === 0) ? localAnswer(message) : null;
  if (local) return NextResponse.json({ success: true, answer: local });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return NextResponse.json({ success: false, error: "ReXo’s AI connection is not configured. Please contact Aarushi Infotech." }, { status: 503 });

  const configured = process.env.GEMINI_MODEL?.trim();
  const models = [...new Set([
    configured && /^[a-z0-9.-]+$/.test(configured) ? configured : "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
  ])];
  const recentUser = (Array.isArray(history) ? history : []).slice().reverse()
    .find((entry: unknown) => typeof entry === "object" && entry !== null && "role" in entry && entry.role === "user" && "content" in entry && typeof entry.content === "string") as { content: string } | undefined;
  const references = relevantReferences(message) || (recentUser ? relevantReferences(recentUser.content.slice(0, 1800)) : "");
  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: rexoSystemInstruction + (references ? `\nRelevant reference material:\n${references}` : "") }] },
    contents: buildConversation(history, message),
    generationConfig: { maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: "minimal" } },
  });

  for (const model of models) {
    if (request.signal.aborted) break;
    const controller = new AbortController();
    const abort = () => controller.abort();
    request.signal.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(abort, 11000);
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: requestBody,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (response.ok && response.body) {
        // Bound stalls between chunks while allowing a longer answer to stream.
        const reader = response.body.getReader();
        const stream = new ReadableStream<Uint8Array>({
          async pull(output) {
            const idleTimer = setTimeout(abort, 20000);
            try {
              const chunk = await reader.read();
              if (chunk.done) {
                request.signal.removeEventListener("abort", abort);
                output.close();
              } else output.enqueue(chunk.value);
            } catch (error) {
              request.signal.removeEventListener("abort", abort);
              output.error(error);
            } finally {
              clearTimeout(idleTimer);
            }
          },
          async cancel() {
            abort();
            request.signal.removeEventListener("abort", abort);
            await reader.cancel().catch(() => undefined);
          },
        });
        return new Response(stream, { headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Accel-Buffering": "no",
        } });
      }
      request.signal.removeEventListener("abort", abort);
      await response.body?.cancel().catch(() => undefined);
      console.warn("[ReXo] Gemini request unavailable", { model, status: response.status });
      if (![404, 429, 500, 502, 503, 504].includes(response.status)) break;
    } catch {
      request.signal.removeEventListener("abort", abort);
      console.warn("[ReXo] Gemini request interrupted", { model });
    } finally {
      clearTimeout(timer);
    }
  }
  return NextResponse.json({
    success: false,
    error: "Gemini is temporarily unavailable. Your question is still here. Please try again.",
  }, { status: 503 });
}
