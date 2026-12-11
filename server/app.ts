import express, { Express } from 'express';
import {
  apiErrorHandler,
  apiNotFoundHandler,
} from './middleware/errorHandler.ts';
import authRouter from './routes/authRoutes.ts';
import healthRouter from './routes/healthRoutes.ts';
import studentPortalRouter from './routes/studentPortalRoutes.ts';
import studentRouter from './routes/studentRoutes.ts';

export function mountApiRoutes(app: Express) {
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/students', studentRouter);
  app.use('/api/student', studentPortalRouter);
  app.use('/api', apiNotFoundHandler);
  app.use('/api', apiErrorHandler);
}
