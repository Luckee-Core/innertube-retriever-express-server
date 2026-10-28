import type { Pool } from 'pg';

/**
 * Insert a pending exchange row for a summary request.
 */
export const insertVideoTranscriptSummaryExchange = async (
  pool: Pool,
  requestId: string,
): Promise<{ id: string }> => {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO video_transcript_summary_exchanges (request_id, status)
     VALUES ($1, 'pending')
     RETURNING id`,
    [requestId],
  );
  const id = result.rows[0]?.id;
  if (!id) throw new Error('Failed to insert summary exchange: no id');
  return { id };
};
