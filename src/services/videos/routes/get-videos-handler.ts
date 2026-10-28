import type { Request, Response } from 'express';
import { listVideos } from '../../../data/videos';
import { requirePgPool } from '../../../utils/http';

/** GET /videos */
export const getVideosHandler = async (_req: Request, res: Response): Promise<void> => {
  try {
    const pool = requirePgPool(res);
    if (!pool) {
      return;
    }
    const videos = await listVideos(pool);
    res.status(200).json({ success: true, data: videos });
  } catch (error) {
    console.error('❌ getVideosHandler error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
