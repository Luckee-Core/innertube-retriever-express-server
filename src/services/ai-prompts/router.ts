import { Router } from 'express';
import { getListHandler } from './routes/get-list-handler';

/**
 * Creates the AI prompts data router.
 */
export const createAiPromptsRouter = (): Router => {
  const router = Router();
  router.get('/list', getListHandler);
  return router;
};
