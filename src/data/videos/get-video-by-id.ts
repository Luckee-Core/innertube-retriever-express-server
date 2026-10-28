import type { Pool } from 'pg';
import type { VideoRecord } from './types';

/**
 * Fetches a single video by UUID.
 */
export const getVideoById = async (pool: Pool, id: string): Promise<VideoRecord | null> => {
  const result = await pool.query<VideoRecord>(
    `SELECT *
     FROM videos
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return result.rows[0] ?? null;
};
