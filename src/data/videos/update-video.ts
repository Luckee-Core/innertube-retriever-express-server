import type { Pool } from 'pg';
import type { UpdateVideoParams, VideoRecord } from './types';

const COLUMN_MAP: Record<keyof UpdateVideoParams, string> = {
  video_id: 'video_id',
  video_url: 'video_url',
  title: 'title',
  author: 'author',
  raw_transcript: 'raw_transcript',
  language_code: 'language_code',
  language_label: 'language_label',
  is_generated: 'is_generated',
  segment_count: 'segment_count',
  segments: 'segments',
  status: 'status',
  fetch_error_code: 'fetch_error_code',
  fetch_error_message: 'fetch_error_message',
};

/**
 * Updates an existing video row by UUID.
 */
export const updateVideo = async (
  pool: Pool,
  id: string,
  params: UpdateVideoParams,
): Promise<VideoRecord> => {
  const setParts: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  for (const key of Object.keys(params) as (keyof UpdateVideoParams)[]) {
    const value = params[key];
    if (value === undefined) continue;

    const column = COLUMN_MAP[key];
    if (key === 'segments') {
      setParts.push(`${column} = $${paramIndex}::jsonb`);
      values.push(JSON.stringify(value));
    } else {
      setParts.push(`${column} = $${paramIndex}`);
      values.push(value);
    }
    paramIndex += 1;
  }

  setParts.push('updated_at = now()');
  values.push(id);

  const result = await pool.query<VideoRecord>(
    `UPDATE videos
     SET ${setParts.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING *`,
    values,
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error(`Failed to update video: no row found for id ${id}`);
  }

  return row;
};
