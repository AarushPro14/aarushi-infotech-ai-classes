import { courseOutlines, contactReference } from "@/data/courseOutlines";
import { rexoKnowledge } from "@/data/rexoKnowledge";
import { learningTopics, type LearningTopic } from "@/data/learningTopics";
import { findReXoFaqAnswer } from "@/data/rexoFaq";

export function normalizeQuestion(text: string) {
  return text.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

export function responseFormat(question: string): "points" | "paragraph" | "default" {
  if (/\b(point wise|pointwise|bullet points?|bulleted|bullet list|numbered list|in points|step by step|steps|list form)\b/i.test(question)) return "points";
  if (/\b(para wise|parawise|paragraph wise|paragraphs?|in prose|in detail)\b/i.test(question)) return "paragraph";
  return "default";
}

function withoutFormatSuffix(question: string) {
  return question.replace(/[,.!?;:]?\s+(?:please\s+)?(?:give|write|answer|explain|respond|provide|show|in|as|with)\s+(?:(?:it|this|the answer|me|a|an|the|in|as|wise|short|simple)\s+)*(?:point[ -]?wise|para(?:graph)?[ -]?wise|bullet points?|bulleted list|numbered list|points|paragraphs?|steps)\s*(?:please)?[.!?]*$/i, "").trim();
}

function formatLocal(text: string, format: ReturnType<typeof responseFormat>) {
  if (format !== "points") return text;
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  return sentences.map((s) => `- ${s}`).join("\n");
}

function exactLearningTopic(question: string): LearningTopic | undefined {
  const normalized = normalizeQuestion(question);
  return learningTopics.find((topic) => topic.aliases.some((alias) =>
    ["", "what is ", "what are ", "explain ", "tell me about "]
      .some((prefix) => normalized === normalizeQuestion(prefix + alias))
  ));
}

/** Only answer locally when the whole request matches a curated question. */
export function localAnswer(question: string): string | null {
  const clean = withoutFormatSuffix(question);
  const format = responseFormat(question);
  const normalized = normalizeQuestion(clean);
  if (["what ai classes are available", "show me all ai classes", "list all ai classes"].includes(normalized) && format === "points") {
    return courseOutlines.map((course) => `- ${course.title}`).join("\n");
  }
  const course = courseOutlines.find((item) => [
    `what does ${item.title} cover`, `what topics are in ${item.title}`,
    `list ${item.title} topics`,
  ].some((q) => normalizeQuestion(q) === normalized));
  if (course) {
    return format === "paragraph" ? `${course.title} covers ${course.topics.join(", ")}.`
      : `${course.title} covers the following topics:\n\n${course.topics.map((topic) => `- ${topic}`).join("\n")}`;
  }
  const faq = findReXoFaqAnswer(clean);
  if (faq) return formatLocal(faq, format);
  const topic = exactLearningTopic(clean);
  if (!topic) return null;
  const points = [...topic.points, `Example: ${topic.example}`];
  return format === "points" ? points.map((point) => `- ${point}`).join("\n") : points.join(" ");
}

/** Supply only relevant reference material to keep requests small. */
export function relevantReferences(question: string): string {
  const normalized = ` ${normalizeQuestion(question)} `;
  const matches = (aliases: string[]) => aliases.reduce((best, alias) => {
    const term = normalizeQuestion(alias);
    return term.length >= 4 && normalized.includes(` ${term} `) ? Math.max(best, term.length) : best;
  }, 0);
  const entries = [
    ...courseOutlines.map((item) => ({ score: matches([item.title]), text: `${item.title} (${item.path}): ${item.topics.join("; ")}.` })),
    { score: matches(["contact aarushi", "aarushi phone", "aarushi email", "contact details"]), text: contactReference },
    ...rexoKnowledge.map((item) => ({ score: matches([item.title, ...item.keywords]), text: `${item.title} (Aarushi Infotech): ${item.answers[0]}` })),
    ...learningTopics.map((item) => ({ score: matches(item.aliases), text: `${item.title} (general learning): ${item.points.join(" ")} Example: ${item.example}` })),
  ];
  return entries.filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 5).map((item) => item.text).join("\n");
}
