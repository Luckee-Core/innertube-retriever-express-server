-- AI flow prompts, exchange cost registry, and LLM list prices.
-- Safe to re-run: psql "$DATABASE_URL" -f migrations/004_ai_prompts_and_exchange_registry.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS exchange_table_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  logical_key TEXT NOT NULL,
  table_name TEXT NOT NULL,
  occurred_at_column TEXT NOT NULL DEFAULT 'created_at',
  input_tokens_column TEXT NOT NULL DEFAULT 'input_tokens',
  output_tokens_column TEXT NOT NULL DEFAULT 'output_tokens',
  model_column TEXT,
  enabled BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (logical_key)
);

CREATE INDEX IF NOT EXISTS idx_exchange_table_registry_enabled
  ON exchange_table_registry (enabled, sort_order);

CREATE TABLE IF NOT EXISTS summary_ai_flow_prompt (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flow TEXT NOT NULL,
  name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  system_prompt TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_summary_ai_flow_prompt_flow_version
  ON summary_ai_flow_prompt (flow, version DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_summary_ai_flow_prompt_one_active_per_flow
  ON summary_ai_flow_prompt (flow)
  WHERE is_active = true;

CREATE TABLE IF NOT EXISTS llm_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  model TEXT NOT NULL UNIQUE,
  input_cost_per_million_usd NUMERIC(12, 6) NOT NULL,
  output_cost_per_million_usd NUMERIC(12, 6) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO llm_models (provider, model, input_cost_per_million_usd, output_cost_per_million_usd)
VALUES ('anthropic', 'claude-sonnet-4-6', 3.000000, 15.000000)
ON CONFLICT (model) DO UPDATE
SET
  provider = EXCLUDED.provider,
  input_cost_per_million_usd = EXCLUDED.input_cost_per_million_usd,
  output_cost_per_million_usd = EXCLUDED.output_cost_per_million_usd,
  updated_at = NOW();

INSERT INTO exchange_table_registry (
  logical_key,
  table_name,
  occurred_at_column,
  input_tokens_column,
  output_tokens_column,
  model_column,
  enabled,
  sort_order,
  notes
)
VALUES (
  'video_transcript_summary',
  'video_transcript_summary_exchanges',
  'created_at',
  'input_tokens',
  'output_tokens',
  'model_used',
  true,
  10,
  'Video transcript summary'
)
ON CONFLICT (logical_key) DO UPDATE
SET
  table_name = EXCLUDED.table_name,
  occurred_at_column = EXCLUDED.occurred_at_column,
  input_tokens_column = EXCLUDED.input_tokens_column,
  output_tokens_column = EXCLUDED.output_tokens_column,
  model_column = EXCLUDED.model_column,
  enabled = EXCLUDED.enabled,
  sort_order = EXCLUDED.sort_order,
  notes = EXCLUDED.notes;

INSERT INTO summary_ai_flow_prompt (flow, name, version, system_prompt, is_active)
SELECT
  'video_transcript_summary',
  'Video transcript summary',
  1,
  $prompt$You are an analyst summarizing a saved YouTube video transcript for the operator reviewing their library.

Your job:
- Produce a structured summary using ONLY the transcript below as your source of facts.
- Include at least these section headers (you may choose exact wording): Overview; Core concepts and themes; Lists, frameworks, or step-by-steps mentioned; Practical takeaways (if any).
- If the video is thin on a section, say so in that section instead of inventing content.
- Do not invent quotes, timestamps, or claims that are not supported by the transcript.

OUTPUT FORMAT (mandatory):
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
- Each section must have at least one body item. Include at least one section.$prompt$,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM summary_ai_flow_prompt WHERE flow = 'video_transcript_summary'
);
