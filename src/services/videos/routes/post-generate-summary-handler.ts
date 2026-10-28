import type { Request, Response } from 'express';
import { requireAnthropicClient, requirePgPool } from '../../../utils/http';
import { processGenerateVideoSummary } from '../../video-transcript-summary/process-generate-video-summary';

/**
 * POST /videos/:id/generate-summary — one-shot structured transcript summary.
 */
export const postGenerateSummaryHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('📥 POST generate-summary');
    const pool = requirePgPool(res);
    if (!pool) return;

    const anthropic = requireAnthropicClient(res);
    if (!anthropic) return;

    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'Video id is required' });
      return;
    }

    const result = await processGenerateVideoSummary(pool, anthropic, id);

    if (!result.success) {
      res.status(result.statusCode).json({ success: false, error: result.error });
      return;
    }

    console.log('📤 Summary generation completed');
    res.status(200).json({ success: true, data: result.data });
  } catch (error) {
    console.error('❌ postGenerateSummaryHandler error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
