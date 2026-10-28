import type { Pool } from 'pg';
import type { VideoRecord } from './types';

/**
 * Fetches a video by YouTube video id (11-char).
 */
export const getVideoByVideoId = async (
  pool: Pool,
  videoId: string,
): Promise<VideoRecord | null> => {
  const result = await pool.query<VideoRecord>(
    `SELECT *
     FROM videos
     WHERE video_id = $1
     LIMIT 1`,
    [videoId],
  );
  return result.rows[0] ?? null;
};
