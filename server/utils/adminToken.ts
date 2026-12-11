import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { UserRole } from '../../src/db/schema.ts';

const fallbackSecret = randomBytes(32);
const TOKEN_TTL_SECONDS = 8 * 60 * 60;

export interface AdminTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  authMethod: 'password';
  iat: number;
  exp: number;
}

function getSigningSecret(): Buffer {
  const configured = process.env['ADMIN_SESSION_SECRET']?.trim();
  if (configured) {
    return Buffer.from(configured, 'utf8');
  }
  return fallbackSecret;
}

export function signAdminToken(claims: {
  sub: string;
  email: string;
  name: string;
  role?: UserRole;
}): string {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: AdminTokenPayload = {
    sub: claims.sub,
    email: claims.email,
    name: claims.name,
    role: claims.role ?? 'ADMIN',
    authMethod: 'password',
    iat: nowSeconds,
    exp: nowSeconds + TOKEN_TTL_SECONDS,
  };

  const encodedPayload = Buffer.from(
    JSON.stringify(payload),
    'utf8'
  ).toString('base64url');
  const signature = createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `adm.${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!token || !token.startsWith('adm.')) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'adm') {
    return null;
  }

  const [, encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return null;
  }

  try {
    const expectedSig = createHmac('sha256', getSigningSecret())
      .update(encodedPayload)
      .digest();
    const providedSigBuffer = Buffer.from(providedSig, 'base64url');

    if (
      providedSigBuffer.length !== expectedSig.length ||
      !timingSafeEqual(providedSigBuffer, expectedSig)
    ) {
      return null;
    }

    const decodedJson = Buffer.from(encodedPayload, 'base64url').toString('utf8');
    const parsed = JSON.parse(decodedJson) as Partial<AdminTokenPayload> & {
      role?: string;
    };

    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.role !== 'string' ||
      parsed.authMethod !== 'password' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }

    const upperRole = parsed.role.toUpperCase();
    if (upperRole !== 'ADMIN' && upperRole !== 'STUDENT') {
      return null;
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSeconds) {
      return null;
    }

    return {
      sub: parsed.sub,
      email: parsed.email,
      name: parsed.name,
      role: upperRole,
      authMethod: 'password',
      iat: typeof parsed.iat === 'number' ? parsed.iat : nowSeconds,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
