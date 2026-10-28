import type { Pool } from 'pg';
import type { VideoTranscriptSummaryRequestStatus } from '../../model/video-transcript-summary';

export type UpdateVideoTranscriptSummaryRequestInput = {
  id: string;
  exchangeId?: string | null;
  responseId?: string | null;
  status?: VideoTranscriptSummaryRequestStatus;
};

/**
 * Patch a transcript summary request row.
 */
export const updateVideoTranscriptSummaryRequest = async (
  pool: Pool,
  input: UpdateVideoTranscriptSummaryRequestInput,
): Promise<void> => {
  const sets: string[] = ['updated_at = NOW()'];
  const values: unknown[] = [];
  let idx = 1;

  if (input.exchangeId !== undefined) {
    sets.push(`exchange_id = $${idx}`);
    values.push(input.exchangeId);
    idx += 1;
  }
  if (input.responseId !== undefined) {
    sets.push(`response_id = $${idx}`);
    values.push(input.responseId);
    idx += 1;
  }
  if (input.status !== undefined) {
    sets.push(`status = $${idx}`);
    values.push(input.status);
    idx += 1;
  }

  values.push(input.id);
  await pool.query(
    `UPDATE video_transcript_summary_requests SET ${sets.join(', ')} WHERE id = $${idx}`,
    values,
  );
};
