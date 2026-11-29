import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

import { setupEarlyMiddleware } from './src/services/middleware';
import { setupErrorHandling } from './src/services/middleware';
import { createHealthRouter } from './src/services/health';
import { createTranscriptRouter } from './src/routes/create-transcript-router';
import { createDataRouter } from './src/services/api-data/router';
import { initManagedClients } from './src/services/managed';
import { startServer } from './src/services/server';
import { readPortFromEnvFile } from './src/utils/env/read-port-from-env-file';

const portFromFile = readPortFromEnvFile();
const PORT = portFromFile ?? (Number(process.env.PORT) || 3048);

if (
  portFromFile !== null &&
  process.env.PORT !== undefined &&
  String(process.env.PORT) !== String(portFromFile)
) {
  console.warn(
    `⚠️ [config] Using PORT=${portFromFile} from .env (ignoring shell PORT=${process.env.PORT})`,
  );
}

/**
 * Bootstraps Express: init managed clients, mount routes, start listening.
 */
const bootstrap = (): void => {
  initManagedClients();

  const app = express();

  setupEarlyMiddleware(app);

  app.use('/', createHealthRouter());
  app.use('/api/health', createHealthRouter());
  app.use('/api/transcript', createTranscriptRouter());
  app.use('/api/data', createDataRouter());

  setupErrorHandling(app);

  startServer(app, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
  });
};

bootstrap();

export default express();
