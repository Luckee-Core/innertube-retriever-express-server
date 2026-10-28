import { Router } from 'express';
import {
  getLatestSummaryHandler,
  getVideoByIdHandler,
  getVideosHandler,
  postGenerateSummaryHandler,
  postRefetchTranscriptHandler,
  postVideoFromUrlHandler,
} from './routes';

/**
 * Creates the videos data router.
 */
export const createVideosRouter = (): Router => {
  const router = Router();
  router.get('/', getVideosHandler);
  router.post('/from-url', postVideoFromUrlHandler);
  router.get('/:id/summary/latest', getLatestSummaryHandler);
  router.post('/:id/generate-summary', postGenerateSummaryHandler);
  router.get('/:id', getVideoByIdHandler);
  router.post('/:id/refetch-transcript', postRefetchTranscriptHandler);
  return router;
};
