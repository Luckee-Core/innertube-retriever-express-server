import type { Pool } from 'pg';
import { getActiveSummaryAiFlowPromptByFlow } from '../../../data/summary-ai-flow-prompt';
import { VIDEO_TRANSCRIPT_SUMMARY_FLOW } from '../../ai-prompts/config';
import { getDefaultSummaryInstructionBlock } from './build-summary-system-prompt';

/**
 * Loads the active summary instruction for a flow, or returns the built-in default.
 */
export const resolveSummarySystemInstruction = async (
  pool: Pool,
  flow: string = VIDEO_TRANSCRIPT_SUMMARY_FLOW,
): Promise<string> => {
  const row = await getActiveSummaryAiFlowPromptByFlow(pool, flow);
  const text = row?.system_prompt?.trim();
  if (text) {
    return text;
  }
  console.warn('⚠️ No active summary_ai_flow_prompt; using built-in instruction');
  return getDefaultSummaryInstructionBlock();
};
