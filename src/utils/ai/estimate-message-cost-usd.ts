import type { LlmModelRow } from '../../model/llm-model';
import { estimateAnthropicMessageCostUsd } from './estimate-anthropic-message-cost-usd';

type TokenRates = {
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
};

const estimateFromRates = (
  rates: TokenRates,
  inputTokens: number,
  outputTokens: number,
): number | null => {
  const usd =
    (inputTokens / 1_000_000) * rates.inputPerMillionUsd +
    (outputTokens / 1_000_000) * rates.outputPerMillionUsd;
  if (!Number.isFinite(usd)) return null;
  return Math.round(usd * 1_000_000) / 1_000_000;
};

/**
 * Estimates USD cost for a completion using `llm_models` when present, else Anthropic family tiers.
 */
export const estimateMessageCostUsd = (
  model: string | null,
  inputTokens: number | null,
  outputTokens: number | null,
  llmModelsByName: Map<string, LlmModelRow>,
): number => {
  const input = typeof inputTokens === 'number' && Number.isFinite(inputTokens) ? inputTokens : 0;
  const output = typeof outputTokens === 'number' && Number.isFinite(outputTokens) ? outputTokens : 0;
  const modelName = model?.trim() ?? '';

  if (modelName) {
    const row = llmModelsByName.get(modelName);
    if (row) {
      const usd = estimateFromRates(
        {
          inputPerMillionUsd: Number(row.input_cost_per_million_usd),
          outputPerMillionUsd: Number(row.output_cost_per_million_usd),
        },
        input,
        output,
      );
      if (usd != null) return usd;
    }
    const fallback = estimateAnthropicMessageCostUsd(modelName, input, output);
    if (fallback != null) return fallback;
  }

  return 0;
};
