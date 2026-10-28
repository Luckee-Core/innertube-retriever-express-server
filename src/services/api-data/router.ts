import { Router } from 'express';
import { createAiPromptsRouter } from '../ai-prompts';
import { createExchangeRegistryRouter } from '../exchange-registry';
import { createVideosRouter } from '../videos/router';

/**
 * Aggregates all /api/data entity routers.
 */
export const createDataRouter = (): Router => {
  const router = Router();
  router.use('/videos', createVideosRouter());
  router.use('/ai-prompts', createAiPromptsRouter());
  router.use('/exchange-registry', createExchangeRegistryRouter());
  return router;
};
