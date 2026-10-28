export type ListedExchangeRow = {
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

export type ListRegistryExchangesInput = {
  limit?: number;
};

export type ListRegistryExchangesResult = {
  rows: ListedExchangeRow[];
  summary: {
    count: number;
    totalEstimatedCostUsd: number;
  };
};
