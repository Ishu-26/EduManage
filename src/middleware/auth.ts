import type { NextFunction, Request, Response } from 'express';
import {
  findUserByUid,
  normalizeRole,
  syncFirebaseUserAndResolveRole,
} from '../../server/repositories/authRepository.ts';
import { verifyAdminToken } from '../../server/utils/adminToken.ts';
import type { UserRole } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthenticatedPrincipal {
  userId?: number;
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authMethod: 'google' | 'password';
  emailVerified: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedPrincipal;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  if (token.startsWith('adm.')) {
    const payload = verifyAdminToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
      return;
    }

    if (payload.role === 'STUDENT') {
      try {
        const dbUser = await findUserByUid(payload.sub);
        if (!dbUser) {
          res.status(401).json({ error: 'Unauthorized: Account not found' });
          return;
        }

        req.user = {
          userId: dbUser.id,
          uid: dbUser.uid,
          email: dbUser.email,
          displayName: dbUser.displayName || payload.name,
          role: normalizeRole(dbUser.role),
          authMethod: 'password',
          emailVerified: false,
        };
        next();
      } catch (error) {
        console.error('Error loading user session from database:', error);
        res.status(500).json({ error: 'Authentication verification failed.' });
      }
      return;
    }

    req.user = {
      uid: payload.sub,
      email: payload.email,
      displayName: payload.name,
      role: 'ADMIN',
      authMethod: 'password',
      emailVerified: true,
    };
    next();
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    const displayName =
      typeof decoded.name === 'string' ? decoded.name : null;

    const dbUser = await syncFirebaseUserAndResolveRole({
      uid: decoded.uid,
      email,
      displayName,
    });

    req.user = {
      userId: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      displayName: dbUser.displayName || displayName || 'EduManage User',
      role: normalizeRole(dbUser.role),
      authMethod: 'google',
      emailVerified: Boolean(decoded.email_verified),
    };
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: Authentication required.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Forbidden: You do not have permission to perform this action.',
      });
      return;
    }

    next();
  };
}
