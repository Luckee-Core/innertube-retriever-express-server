import type { Pool } from 'pg';
import {
  listEnabledExchangeRegistryRows,
  listExchangeRowsFromRegistryEntry,
  listVideoTranscriptSummaryContextByExchangeIds,
} from '../../data/exchange-table-registry';
import { listLlmModels } from '../../data/llm-models';
import { estimateMessageCostUsd } from '../../utils/ai';
import { SUMMARY_AI_FLOW_PROMPT_FLOW_LABELS, VIDEO_TRANSCRIPT_SUMMARY_FLOW } from '../ai-prompts/config';
import type { ListRegistryExchangesInput, ListRegistryExchangesResult, ListedExchangeRow } from './types';

const resolveEstimatedCostUsd = (
  storedUsd: number | null,
  inputTokens: number | null,
  outputTokens: number | null,
  modelUsed: string | null,
  llmModelsByName: Map<string, import('../../model/llm-model').LlmModelRow>,
): number => {
  if (typeof storedUsd === 'number' && Number.isFinite(storedUsd)) {
    return storedUsd;
  }
  return estimateMessageCostUsd(modelUsed, inputTokens, outputTokens, llmModelsByName);
};

/**
 * Lists exchanges from all enabled `exchange_table_registry` rows.
 */
export const processListRegistryExchanges = async (
  pool: Pool,
  input: ListRegistryExchangesInput = {},
): Promise<ListRegistryExchangesResult | { error: string }> => {
  const limitRaw = typeof input.limit === 'number' ? input.limit : 100;
  const perSourceLimit = Math.min(Math.max(limitRaw, 1), 200);

  const registryResult = await listEnabledExchangeRegistryRows(pool);
  if ('error' in registryResult) return { error: registryResult.error };

  if (registryResult.rows.length === 0) {
    console.warn('⚠️ exchange_table_registry has no enabled rows');
  }

  const llmRows = await listLlmModels(pool);
  const llmModelsByName = new Map(llmRows.map((row) => [row.model, row]));

  const merged: ListedExchangeRow[] = [];

  for (const entry of registryResult.rows) {
    const result = await listExchangeRowsFromRegistryEntry(pool, entry, perSourceLimit);

    if ('error' in result) {
      console.warn(`⚠️ Registry source "${entry.logical_key}" skipped: ${result.error}`);
      continue;
    }

    if (result.rows.length === 0) continue;

    const defaultFlowLabel =
      SUMMARY_AI_FLOW_PROMPT_FLOW_LABELS[entry.logical_key] ?? entry.logical_key;

    let contextByExchangeId = new Map<string, string>();
    if (entry.logical_key === VIDEO_TRANSCRIPT_SUMMARY_FLOW) {
      contextByExchangeId = await listVideoTranscriptSummaryContextByExchangeIds(
        pool,
        result.rows.map((r) => r.exchange_id),
      );
    }

    const contextFallback = entry.notes?.trim() || defaultFlowLabel;

    for (const row of result.rows) {
      merged.push({
        exchangeId: row.exchange_id,
        logicalKey: entry.logical_key,
        flowLabel: defaultFlowLabel,
        status: row.status,
        modelUsed: row.model_used,
        inputTokens: row.input_tokens,
        outputTokens: row.output_tokens,
        estimatedCostUsd: resolveEstimatedCostUsd(
          row.estimated_usd,
          row.input_tokens,
          row.output_tokens,
          row.model_used,
          llmModelsByName,
        ),
        occurredAt: row.occurred_at,
        contextLabel: contextByExchangeId.get(row.exchange_id) ?? contextFallback,
      });
    }
  }

  merged.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  const rows = merged.slice(0, perSourceLimit);
  const totalEstimatedCostUsd = rows.reduce((sum, row) => sum + row.estimatedCostUsd, 0);

  return {
    rows,
    summary: { count: rows.length, totalEstimatedCostUsd },
  };
};
