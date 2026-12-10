import { NextFunction, Request, Response } from 'express';
import { DuplicateStudentError } from '../repositories/studentRepository.ts';

export class HttpError extends Error {
  statusCode: number;
  details?: Record<string, string>;

  constructor(
    statusCode: number,
    message: string,
    details?: Record<string, string>
  ) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function apiNotFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    error: 'API endpoint not found.',
    path: req.originalUrl,
  });
}

export function apiErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: 'Invalid JSON request body.',
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof DuplicateStudentError) {
    res.status(409).json({
      error: err.message,
    });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'Internal server error.',
  });
}
