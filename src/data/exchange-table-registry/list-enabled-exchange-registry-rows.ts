import type { Pool } from 'pg';
import type { ExchangeTableRegistryRow } from './types';
import { isMissingTableError } from '../../utils/postgres/is-missing-table-error';

type RegistryDbRow = {
  id: string;
  logical_key: string;
  table_name: string;
  occurred_at_column: string;
  input_tokens_column: string;
  output_tokens_column: string;
  model_column: string | null;
  enabled: boolean;
  sort_order: number;
  notes: string | null;
};

/**
 * Lists enabled rows from `exchange_table_registry` ordered for costs aggregation.
 */
export const listEnabledExchangeRegistryRows = async (
  pool: Pool,
): Promise<{ rows: ExchangeTableRegistryRow[] } | { error: string }> => {
  console.log('💾 listEnabledExchangeRegistryRows');

  try {
    const result = await pool.query<RegistryDbRow>(
      `SELECT id, logical_key, table_name, occurred_at_column, input_tokens_column,
              output_tokens_column, model_column, enabled, sort_order, notes
       FROM exchange_table_registry
       WHERE enabled = true
       ORDER BY sort_order ASC`,
    );

    const rows: ExchangeTableRegistryRow[] = result.rows.map((row) => ({
      id: String(row.id ?? ''),
      logical_key: String(row.logical_key ?? ''),
      table_name: String(row.table_name ?? ''),
      occurred_at_column: String(row.occurred_at_column ?? 'created_at'),
      input_tokens_column: String(row.input_tokens_column ?? 'input_tokens'),
      output_tokens_column: String(row.output_tokens_column ?? 'output_tokens'),
      model_column: row.model_column != null ? String(row.model_column) : null,
      enabled: Boolean(row.enabled),
      sort_order: typeof row.sort_order === 'number' ? row.sort_order : 0,
      notes: row.notes != null ? String(row.notes) : null,
    }));

    return { rows };
  } catch (error) {
    if (error instanceof Error && isMissingTableError(error as { code?: string; message?: string })) {
      return { rows: [] };
    }
    const message = error instanceof Error ? error.message : 'Failed to list registry rows';
    return { error: message };
  }
};
