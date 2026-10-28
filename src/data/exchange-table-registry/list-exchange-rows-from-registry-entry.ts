import type { Pool } from 'pg';
import type { ExchangeTableRegistryRow, RegistryExchangeSourceRow } from './types';

const isSafeColumnName = (name: string): boolean => /^[a-z_][a-z0-9_]*$/i.test(name);

const isSafeTableName = (name: string): boolean => /^[a-z_][a-z0-9_]*$/i.test(name);

const asInt = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const asString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const asUsd = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

/**
 * Reads exchange rows for one registry entry using registry column metadata.
 */
export const listExchangeRowsFromRegistryEntry = async (
  pool: Pool,
  entry: ExchangeTableRegistryRow,
  limit: number,
): Promise<{ rows: RegistryExchangeSourceRow[] } | { error: string }> => {
  const lim = Math.min(Math.max(limit, 1), 200);

  if (!isSafeTableName(entry.table_name)) {
    return { error: 'Invalid table name in registry' };
  }

  const columnSet = new Set<string>(['id', 'status']);
  const registryColumns = [
    entry.occurred_at_column,
    entry.input_tokens_column,
    entry.output_tokens_column,
    entry.model_column,
  ];

  for (const column of registryColumns) {
    if (column && isSafeColumnName(column)) {
      columnSet.add(column);
    }
  }

  if (!isSafeColumnName(entry.occurred_at_column)) {
    return { error: 'Invalid occurred_at column in registry' };
  }

  const selectList = [...columnSet].map((col) => `"${col}"`).join(', ');
  const orderColumn = `"${entry.occurred_at_column}"`;

  try {
    const result = await pool.query<Record<string, unknown>>(
      `SELECT ${selectList} FROM "${entry.table_name}" ORDER BY ${orderColumn} DESC LIMIT $1`,
      [lim],
    );

    const rows = result.rows.map((row) => ({
      exchange_id: String(row.id),
      status: String(row.status ?? ''),
      input_tokens: asInt(row[entry.input_tokens_column]),
      output_tokens: asInt(row[entry.output_tokens_column]),
      model_used: entry.model_column ? asString(row[entry.model_column]) : null,
      estimated_usd: asUsd(row.estimated_usd),
      occurred_at: String(row[entry.occurred_at_column] ?? ''),
    }));

    return { rows };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to read exchange rows';
    return { error: message };
  }
};
