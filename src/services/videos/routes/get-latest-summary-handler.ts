import type { Request, Response } from 'express';
import { getLatestCompletedVideoTranscriptSummary } from '../../../data/video-transcript-summary';
import { requirePgPool } from '../../../utils/http';

/**
 * GET /videos/:id/summary/latest — latest completed summary ledger triple or null.
 */
export const getLatestSummaryHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('📥 GET summary/latest');
    const pool = requirePgPool(res);
    if (!pool) return;

    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'Video id is required' });
      return;
    }

    const data = await getLatestCompletedVideoTranscriptSummary(pool, id);
    console.log('📤 Summary latest loaded');
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('❌ getLatestSummaryHandler error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
