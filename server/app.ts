import express, { Express } from 'express';
import {
  apiErrorHandler,
  apiNotFoundHandler,
} from './middleware/errorHandler.ts';
import healthRouter from './routes/healthRoutes.ts';

export function mountApiRoutes(app: Express) {
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', healthRouter);
  app.use('/api', apiNotFoundHandler);
  app.use(apiErrorHandler);
}
