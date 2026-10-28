import type { Pool } from 'pg';
import { listSummaryAiFlowPrompts } from '../../data/summary-ai-flow-prompt';
import { SUMMARY_AI_FLOW_PROMPT_FLOW_LABELS } from './config';
import type { ListedAiPrompt } from './types';

/**
 * Lists all versioned summary AI flow prompts for the admin UI.
 */
export const processListAiPrompts = async (
  pool: Pool,
): Promise<{ data: ListedAiPrompt[]; warnings: string[] }> => {
  const rows = await listSummaryAiFlowPrompts(pool);
  const warnings: string[] = [];

  if (rows.length === 0) {
    warnings.push(
      'No AI prompt rows found. Run migrations/004_ai_prompts_and_exchange_registry.sql against local Postgres.',
    );
  }

  const data = rows.map((row) => ({
    id: row.id,
    flow: row.flow,
    flowLabel: SUMMARY_AI_FLOW_PROMPT_FLOW_LABELS[row.flow] ?? row.flow,
    name: row.name,
    version: row.version,
    systemPrompt: row.system_prompt,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));

  return { data, warnings };
};
