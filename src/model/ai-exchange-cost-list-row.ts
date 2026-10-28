/** One row in the AI exchange costs list API. */
export type AiExchangeCostListRow = {
  exchangeId: string;
  logicalKey: string;
  flowLabel: string;
  status: string;
  modelUsed: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  estimatedCostUsd: number;
  occurredAt: string;
  contextLabel: string;
};

export type AiExchangeCostsListResult = {
  rows: AiExchangeCostListRow[];
  summary: {
    count: number;
    totalEstimatedCostUsd: number;
  };
};
