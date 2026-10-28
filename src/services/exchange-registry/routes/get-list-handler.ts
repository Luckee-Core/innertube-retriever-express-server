import type { Request, Response } from 'express';
import { requirePgPool } from '../../../utils/http/require-pg-pool';
import { processListRegistryExchanges } from '../process-list-registry-exchanges';

/**
 * GET /api/data/exchange-registry/list?limit=
 */
export const getListHandler = async (req: Request, res: Response): Promise<Response> => {
  console.log('📥 GET /api/data/exchange-registry/list');

  const pool = requirePgPool(res);
  if (!pool) {
    return res;
  }

  const limitRaw = typeof req.query.limit === 'string' ? Number(req.query.limit) : 100;
  const limit = Number.isFinite(limitRaw) ? limitRaw : 100;

  try {
    const result = await processListRegistryExchanges(pool, { limit });

    if ('error' in result) {
      return res.status(500).json({ success: false, error: result.error });
    }

    console.log('📤 200 GET /api/data/exchange-registry/list');
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list exchanges';
    console.error('❌ GET /api/data/exchange-registry/list:', message);
    return res.status(500).json({ success: false, error: message });
  }
};
