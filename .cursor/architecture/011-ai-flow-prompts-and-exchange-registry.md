# 011 – AI flow prompts and exchange registry

## Status

Accepted.

## Context

Operators need read APIs for versioned summary prompts and a unified view of token usage across ledger exchange tables. Video transcript summary already persists `input_tokens` / `output_tokens` on `video_transcript_summary_exchanges` (see innertube-web ADR 012). Generate-summary should use the **active** DB prompt when migration 004 is applied.

## Decision

### Tables (`migrations/004_ai_prompts_and_exchange_registry.sql`)

- `summary_ai_flow_prompt` — flow key, version, `system_prompt` (instruction only), `is_active` (one active per flow).
- `exchange_table_registry` — maps `logical_key` → physical `*_exchanges` table and token column names.
- `llm_models` — optional per-model USD rates for cost estimates.

Seeds: flow `video_transcript_summary`, registry row for `video_transcript_summary_exchanges`, default prompt text matching built-in fallback, `claude-sonnet-4-6` rate row.

### Prompt split

- **Stored:** persona, task, JSON output rules (no transcript).
- **Runtime:** `resolveSummarySystemInstruction` loads active row; `buildSummarySystemPromptFromInstruction` appends title, author, URL, and transcript in `process-generate-video-summary`.

Missing table or empty prompt → log `⚠️` and use `getDefaultSummaryInstructionBlock()`.

### HTTP (`createDataRouter`)

| Route | Handler |
|-------|---------|
| `GET /api/data/ai-prompts/list` | All `summary_ai_flow_prompt` rows + optional `warnings` |
| `GET /api/data/exchange-registry/list?limit=` | Merged exchanges from enabled registry rows |

### Costs

- `processListRegistryExchanges` reads registry entries, aggregates rows, joins video title for `video_transcript_summary` via `listVideoTranscriptSummaryContextByExchangeIds`.
- `estimateMessageCostUsd` uses `llm_models` when present; falls back to Anthropic tier heuristics in `estimate-anthropic-message-cost-usd`.

### Data layout

- CRUD: `src/data/summary-ai-flow-prompt/`, `src/data/exchange-table-registry/`, `src/data/llm-models/`.
- Services: `src/services/ai-prompts/`, `src/services/exchange-registry/`.

## Related

- innertube-web [012 – Video transcript summary ledger](../../../innertube-web/.cursor/architecture/012-video-transcript-summary-ledger.md)
- innertube-web [013 – AI prompts read-only](../../../innertube-web/.cursor/architecture/013-ai-prompts-read-only.md), [014 – AI exchange costs](../../../innertube-web/.cursor/architecture/014-ai-exchange-costs.md)
- mentorai [006 – AI request/exchange/response auditing](https://github.com/Luckee-Core/mentorai-server/blob/main/context/docs/architecture/006-ai-request-exchange-response-auditing.md)

## Future

- POST/PATCH to create and activate prompt versions from the UI.
- Additional flows and registry rows.
