# Connect ReXo to Gemini

ReXo calls Gemini from the server-side `/api/rexo` route.

## Local setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Add `GEMINI_API_KEY=your_key` to `.env.local` in the project root.
3. Restart the development server and open ReXo.
4. Ask an open-ended question such as “Compare supervised and unsupervised learning in three paragraphs.” This exercises Gemini. Short curated questions can be answered locally.

Keep the key on the server. Never put it in browser code, a `NEXT_PUBLIC_` variable, or source control.

## Models and availability

The default model is `gemini-3.1-flash-lite`. Set `GEMINI_MODEL` to a supported model ID to override it. The route tries `gemini-3.5-flash-lite` once if the first model is unavailable, rate limited, or fails to respond. Model access and quotas depend on the Google project.

Replies stream as they arrive. Each model has an 11-second response-header deadline and a 20-second stream idle deadline. When both attempts fail, the chat offers a retry. An upstream outage or missing key can still prevent an answer.

For deployment, set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the hosting project's environment variables, then redeploy. Review Google's [pricing and data use details](https://ai.google.dev/gemini-api/docs/pricing) before launch. Avoid inviting visitors to share sensitive information.

## Knowledge and response formats

- `data/courseOutlines.ts` contains topics from the six class pages and contact details from the Contact section. Update it when those pages change.
- `data/rexoKnowledge.ts` contains website facts.
- `data/learningTopics.ts` contains general learning notes and examples.
- `data/rexoFaq.ts` contains curated FAQ answers.
- `lib/rexoKnowledge.ts` selects relevant references and handles exact local questions.
- `lib/rexoSystemInstruction.ts` controls Gemini's response style, including point-wise, paragraph-wise and custom formatting.

Run `node scripts/test-rexo.cjs` to check local matching and reference selection.
