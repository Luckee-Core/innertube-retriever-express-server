import type { ExchangeTableRegistryRow } from '../../model/exchange-table-registry';

export type { ExchangeTableRegistryRow };

export type RegistryExchangeSourceRow = {
  exchange_id: string;
  status: string;
  input_tokens: number | null;
  output_tokens: number | null;
  model_used: string | null;
  estimated_usd: number | null;
  occurred_at: string;
};
