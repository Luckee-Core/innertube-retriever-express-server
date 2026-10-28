export type TranscriptSummaryContext = {
  title: string;
  author: string;
  videoUrl?: string;
  transcriptText: string;
};

const DEFAULT_PERSONA = `You are an analyst summarizing a saved YouTube video transcript for the operator reviewing their library.`;

const DEFAULT_TASK = `- Produce a structured summary using ONLY the transcript below as your source of facts.
- Include at least these section headers (you may choose exact wording): Overview; Core concepts and themes; Lists, frameworks, or step-by-steps mentioned; Practical takeaways (if any).
- If the video is thin on a section, say so in that section instead of inventing content.
- Do not invent quotes, timestamps, or claims that are not supported by the transcript.
- Use at most 5–7 sections. Keep paragraphs to 2–4 sentences; use "list" items for enumerations instead of long prose.
- Your reply must be one complete JSON object: close every string, array, and object—never stop mid-field.`;

const OUTPUT_FORMAT_BLOCK = `OUTPUT FORMAT (mandatory):
- Your entire reply MUST be a single JSON object and nothing else.
- Do NOT wrap the JSON in markdown code fences. Do NOT add text before or after the JSON.
- Do NOT use markdown headings (#), bullets (-), or bold for structure—put all structure in JSON only.
- Plain sentences belong inside JSON string fields (e.g. "content" or list "items"), not as raw markdown.

The JSON shape must be:
{
  "sections": [
    {
      "id": "string (unique per section)",
      "header": "string (short section title)",
      "summary": "optional string (one-line overview)",
      "body": [
        { "id": "string", "type": "paragraph", "content": "string" },
        { "id": "string", "type": "subheader", "content": "string" },
        { "id": "string", "type": "list", "items": ["string", "..."] },
        { "id": "string", "type": "plan", "items": ["string", "..."] }
      ]
    }
  ]
}

Rules for "body" items:
- Use "paragraph" for prose (content required).
- Use "subheader" to group related paragraphs or lists (content is the subheading text).
- Use "list" or "plan" for bullet-style points (items: non-empty array of strings).
- Each section must have at least one body item. Include at least one section.`;

/**
 * Default instruction block stored in `summary_ai_flow_prompt` (no per-video or transcript lines).
 */
export const getDefaultSummaryInstructionBlock = (): string =>
  `${DEFAULT_PERSONA}

Your job:
${DEFAULT_TASK}

${OUTPUT_FORMAT_BLOCK}`;

const appendRuntimeContext = (instruction: string, ctx: TranscriptSummaryContext): string => {
  const urlLine = ctx.videoUrl?.trim() ? `Video URL: ${ctx.videoUrl.trim()}\n` : '';
  const title = ctx.title?.trim() || 'Unknown title';
  const author = ctx.author?.trim() || 'Unknown author';

  return `${instruction.trim()}

Video title: ${title}
Author/channel: ${author}
${urlLine}
--- TRANSCRIPT START ---
${ctx.transcriptText}
--- TRANSCRIPT END ---`;
};

/**
 * Builds full system prompt from a DB instruction block plus runtime video context.
 */
export const buildSummarySystemPromptFromInstruction = (
  instruction: string,
  ctx: TranscriptSummaryContext,
): string => appendRuntimeContext(instruction, ctx);

/**
 * System prompt: default instruction + video metadata + transcript text.
 */
export const buildSummarySystemPrompt = (ctx: TranscriptSummaryContext): string =>
  buildSummarySystemPromptFromInstruction(getDefaultSummaryInstructionBlock(), ctx);
