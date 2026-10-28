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
 * Lists all summary AI flow prompts ordered by flow and version desc.
 */
export const listSummaryAiFlowPrompts = async (pool: Pool): Promise<SummaryAiFlowPromptRow[]> => {
  console.log('💾 listSummaryAiFlowPrompts');

  try {
    const result = await pool.query<PromptRow>(
      `SELECT id, flow, name, version, system_prompt, is_active, created_at
       FROM summary_ai_flow_prompt
       ORDER BY flow ASC, version DESC`,
    );

    return result.rows.map((row) => ({
      id: String(row.id),
      flow: String(row.flow ?? ''),
      name: String(row.name ?? ''),
      version: typeof row.version === 'number' ? row.version : 1,
      system_prompt: String(row.system_prompt ?? ''),
      is_active: Boolean(row.is_active),
      created_at: String(row.created_at ?? ''),
    }));
  } catch (error) {
    if (error instanceof Error && isMissingTableError(error as { code?: string; message?: string })) {
      console.warn('⚠️ summary_ai_flow_prompt table missing; returning [].');
      return [];
    }
    throw error;
  }
};
