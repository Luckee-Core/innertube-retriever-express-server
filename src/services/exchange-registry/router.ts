import { Router } from 'express';
import { getListHandler } from './routes/get-list-handler';

/**
 * Creates the exchange registry data router.
 */
export const createExchangeRegistryRouter = (): Router => {
  const router = Router();
  router.get('/list', getListHandler);
  return router;
};
