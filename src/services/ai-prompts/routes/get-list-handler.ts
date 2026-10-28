import type { Request, Response } from 'express';
import { requirePgPool } from '../../../utils/http/require-pg-pool';
import { processListAiPrompts } from '../process-list-ai-prompts';

/**
 * GET /api/data/ai-prompts/list
 */
export const getListHandler = async (_req: Request, res: Response): Promise<Response> => {
  console.log('📥 GET /api/data/ai-prompts/list');

  const pool = requirePgPool(res);
  if (!pool) {
    return res;
  }

  try {
    const result = await processListAiPrompts(pool);
    console.log('📤 200 GET /api/data/ai-prompts/list');
    return res.status(200).json({
      success: true,
      data: result.data,
      warnings: result.warnings.length > 0 ? result.warnings : undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list AI prompts';
    console.error('❌ GET /api/data/ai-prompts/list:', message);
    return res.status(500).json({ success: false, error: message });
  }
};
