type TokenRates = {
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
};

/**
 * Resolves rough list-price $/MTok tiers from the model id (substring match).
 */
const resolveRates = (model: string): TokenRates | null => {
  const m = model.toLowerCase();
  if (m.includes('haiku')) {
    return { inputPerMillionUsd: 1, outputPerMillionUsd: 5 };
  }
  if (m.includes('sonnet')) {
    return { inputPerMillionUsd: 3, outputPerMillionUsd: 15 };
  }
  if (m.includes('opus')) {
    return { inputPerMillionUsd: 15, outputPerMillionUsd: 75 };
  }
  return null;
};

/**
 * Estimates USD cost for a single Messages completion from token counts and model id.
 */
export const estimateAnthropicMessageCostUsd = (
  model: string,
  inputTokens: number,
  outputTokens: number,
): number | null => {
  const rates = resolveRates(model);
  if (!rates) return null;
  const usd =
    (inputTokens / 1_000_000) * rates.inputPerMillionUsd +
    (outputTokens / 1_000_000) * rates.outputPerMillionUsd;
  if (!Number.isFinite(usd)) return null;
  return Math.round(usd * 1_000_000) / 1_000_000;
};
