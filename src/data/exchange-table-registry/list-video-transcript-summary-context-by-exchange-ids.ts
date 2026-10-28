import type { Pool } from 'pg';

/**
 * Maps summary exchange ids to a human-readable video context label.
 */
export const listVideoTranscriptSummaryContextByExchangeIds = async (
  pool: Pool,
  exchangeIds: string[],
): Promise<Map<string, string>> => {
  const map = new Map<string, string>();
  if (exchangeIds.length === 0) {
    return map;
  }

  console.log('💾 listVideoTranscriptSummaryContextByExchangeIds', { count: exchangeIds.length });

  const result = await pool.query<{ exchange_id: string; label: string }>(
    `SELECT e.id AS exchange_id,
            COALESCE(NULLIF(TRIM(v.title), ''), v.video_id, 'Video') AS label
     FROM video_transcript_summary_exchanges e
     INNER JOIN video_transcript_summary_requests r ON r.id = e.request_id
     INNER JOIN videos v ON v.id = r.video_id
     WHERE e.id = ANY($1::uuid[])`,
    [exchangeIds],
  );

  for (const row of result.rows) {
    map.set(String(row.exchange_id), String(row.label ?? 'Video'));
  }

  return map;
};
