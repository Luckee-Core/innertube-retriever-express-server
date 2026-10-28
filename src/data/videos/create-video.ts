import type { Pool } from 'pg';
import type { CreateVideoParams, VideoRecord } from './types';

/**
 * Inserts a new video row.
 */
export const createVideo = async (pool: Pool, params: CreateVideoParams): Promise<VideoRecord> => {
  const result = await pool.query<VideoRecord>(
    `INSERT INTO videos (
      video_id,
      video_url,
      title,
      author,
      raw_transcript,
      language_code,
      language_label,
      is_generated,
      segment_count,
      segments,
      status,
      fetch_error_code,
      fetch_error_message,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13, now(), now())
    RETURNING *`,
    [
      params.video_id,
      params.video_url,
      params.title ?? null,
      params.author ?? null,
      params.raw_transcript ?? null,
      params.language_code ?? null,
      params.language_label ?? null,
      params.is_generated ?? false,
      params.segment_count ?? 0,
      JSON.stringify(params.segments ?? []),
      params.status ?? 'ready',
      params.fetch_error_code ?? null,
      params.fetch_error_message ?? null,
    ],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error('Failed to create video: no row returned');
  }

  return row;
};
