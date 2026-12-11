import type { NextFunction, Request, Response } from 'express';

interface AttemptBucket {
  count: number;
  resetAt: number;
}

const MAX_ATTEMPTS = 15;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_KEYS = 2000;
const buckets = new Map<string, AttemptBucket>();

export function authRateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const now = Date.now();
  const key = req.ip || 'unknown';

  if (buckets.size > MAX_TRACKED_KEYS) {
    for (const [entryKey, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(entryKey);
      }
    }
  }

  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (current.count >= MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((current.resetAt - now) / 1000);
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.status(429).json({
      error: 'Too many authentication attempts. Please try again shortly.',
    });
    return;
  }

  current.count += 1;
  next();
}
