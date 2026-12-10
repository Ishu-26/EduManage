import { NextFunction, Request, Response } from 'express';

export function apiNotFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    error: 'API endpoint not found',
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
      error: 'Invalid JSON request body',
    });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'Internal server error',
  });
}
