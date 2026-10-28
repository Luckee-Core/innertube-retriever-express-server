import type { Pool } from 'pg';
import type { VideoRecord } from './types';

/**
 * Lists all videos, newest first.
 */
export const listVideos = async (pool: Pool): Promise<VideoRecord[]> => {
  const result = await pool.query<VideoRecord>(
    `SELECT *
     FROM videos
     ORDER BY created_at DESC`,
  );
  return result.rows;
};
