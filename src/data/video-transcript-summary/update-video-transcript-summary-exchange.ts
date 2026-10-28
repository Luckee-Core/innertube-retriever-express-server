import type { Pool } from 'pg';
import type { VideoTranscriptSummaryRequestStatus } from '../../model/video-transcript-summary';

export type UpdateVideoTranscriptSummaryExchangeInput = {
  id: string;
  responseId?: string | null;
  inputTokens?: number | null;
  outputTokens?: number | null;
  totalTokens?: number | null;
  modelUsed?: string | null;
  status?: VideoTranscriptSummaryRequestStatus;
};

/**
 * Patch a transcript summary exchange row.
 */
export const updateVideoTranscriptSummaryExchange = async (
  pool: Pool,
  input: UpdateVideoTranscriptSummaryExchangeInput,
): Promise<void> => {
  const sets: string[] = ['updated_at = NOW()'];
  const values: unknown[] = [];
  let idx = 1;

  if (input.responseId !== undefined) {
    sets.push(`response_id = $${idx}`);
    values.push(input.responseId);
    idx += 1;
  }
  if (input.inputTokens !== undefined) {
    sets.push(`input_tokens = $${idx}`);
    values.push(input.inputTokens);
    idx += 1;
  }
  if (input.outputTokens !== undefined) {
    sets.push(`output_tokens = $${idx}`);
    values.push(input.outputTokens);
    idx += 1;
  }
  if (input.totalTokens !== undefined) {
    sets.push(`total_tokens = $${idx}`);
    values.push(input.totalTokens);
    idx += 1;
  }
  if (input.modelUsed !== undefined) {
    sets.push(`model_used = $${idx}`);
    values.push(input.modelUsed);
    idx += 1;
  }
  if (input.status !== undefined) {
    sets.push(`status = $${idx}`);
    values.push(input.status);
    idx += 1;
  }

  values.push(input.id);
  await pool.query(
    `UPDATE video_transcript_summary_exchanges SET ${sets.join(', ')} WHERE id = $${idx}`,
    values,
  );
};
