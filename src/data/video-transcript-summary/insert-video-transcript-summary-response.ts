import type { Pool } from 'pg';
import type { VideoTranscriptSummaryResponseStored } from '../../model/video-transcript-summary';

/**
 * Insert assistant summary payload (raw + optional structured UI).
 */
export const insertVideoTranscriptSummaryResponse = async (
  pool: Pool,
  payload: VideoTranscriptSummaryResponseStored,
): Promise<{ id: string }> => {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO video_transcript_summary_responses (structured)
     VALUES ($1::jsonb)
     RETURNING id`,
    [JSON.stringify(payload)],
  );
  const id = result.rows[0]?.id;
  if (!id) throw new Error('Failed to insert summary response: no id');
  return { id };
};
