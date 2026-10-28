import type { Pool } from 'pg';
import { isMissingTableError } from '../../utils/postgres/is-missing-table-error';
import type { SummaryAiFlowPromptRow } from './types';

type PromptRow = {
  id: string;
  flow: string;
  name: string;
  version: number;
  system_prompt: string;
  is_active: boolean;
  created_at: string;
};

/**
 * Returns the active summary AI flow prompt for a flow key.
 */
export const getActiveSummaryAiFlowPromptByFlow = async (
  pool: Pool,
  flow: string,
): Promise<SummaryAiFlowPromptRow | null> => {
  console.log('💾 getActiveSummaryAiFlowPromptByFlow', { flow });

  try {
    const result = await pool.query<PromptRow>(
      `SELECT id, flow, name, version, system_prompt, is_active, created_at
       FROM summary_ai_flow_prompt
       WHERE flow = $1 AND is_active = true
       ORDER BY version DESC
       LIMIT 1`,
      [flow],
    );

    const row = result.rows[0];
    if (!row) {
      return null;
    }

    return {
      id: String(row.id),
      flow: String(row.flow ?? ''),
      name: String(row.name ?? ''),
      version: typeof row.version === 'number' ? row.version : 1,
      system_prompt: String(row.system_prompt ?? ''),
      is_active: Boolean(row.is_active),
      created_at: String(row.created_at ?? ''),
    };
  } catch (error) {
    if (error instanceof Error && isMissingTableError(error as { code?: string; message?: string })) {
      console.warn('⚠️ summary_ai_flow_prompt table missing');
      return null;
    }
    throw error;
  }
};
