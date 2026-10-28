import type { Pool } from 'pg';

export type InsertVideoTranscriptSummaryRequestInput = {
  videoId: string;
  trigger?: string;
};

/**
 * Insert a pending transcript summary request row.
 */
export const insertVideoTranscriptSummaryRequest = async (
  pool: Pool,
  input: InsertVideoTranscriptSummaryRequestInput,
): Promise<{ id: string }> => {
  const trigger = input.trigger?.trim() || 'generate_summary';
  const result = await pool.query<{ id: string }>(
    `INSERT INTO video_transcript_summary_requests (video_id, trigger, status)
     VALUES ($1, $2, 'pending')
     RETURNING id`,
    [input.videoId, trigger],
  );
  const id = result.rows[0]?.id;
  if (!id) throw new Error('Failed to insert summary request: no id');
  return { id };
};
