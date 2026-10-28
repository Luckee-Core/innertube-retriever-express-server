import type { Pool } from 'pg';
import type { LlmModelRow } from '../../model/llm-model';
import { isMissingTableError } from '../../utils/postgres/is-missing-table-error';

type DbRow = {
  id: string;
  provider: string;
  model: string;
  input_cost_per_million_usd: string | number;
  output_cost_per_million_usd: string | number;
  created_at: string;
  updated_at: string;
};

/**
 * Lists all LLM list-price rows for cost estimation.
 */
export const listLlmModels = async (pool: Pool): Promise<LlmModelRow[]> => {
  console.log('💾 listLlmModels');

  try {
    const result = await pool.query<DbRow>(
      `SELECT id, provider, model, input_cost_per_million_usd, output_cost_per_million_usd,
              created_at, updated_at
       FROM llm_models
       ORDER BY model ASC`,
    );

    return result.rows.map((row) => ({
      id: String(row.id),
      provider: String(row.provider ?? ''),
      model: String(row.model ?? ''),
      input_cost_per_million_usd: Number(row.input_cost_per_million_usd),
      output_cost_per_million_usd: Number(row.output_cost_per_million_usd),
      created_at: String(row.created_at ?? ''),
      updated_at: String(row.updated_at ?? ''),
    }));
  } catch (error) {
    if (error instanceof Error && isMissingTableError(error as { code?: string; message?: string })) {
      console.warn('⚠️ llm_models table missing; returning [].');
      return [];
    }
    throw error;
  }
};
