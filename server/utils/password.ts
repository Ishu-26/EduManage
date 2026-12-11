import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';

const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const MAX_PASSWORD_LENGTH = 128;

function deriveScryptKey(
  password: string,
  salt: Buffer,
  N: number,
  r: number,
  p: number,
  keyLength: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, { N, r, p }, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password cannot be empty.');
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `Password cannot exceed ${MAX_PASSWORD_LENGTH} characters.`
    );
  }

  const salt = randomBytes(SALT_BYTES);
  const derivedKey = await deriveScryptKey(
    password,
    salt,
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    KEY_LENGTH
  );

  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${derivedKey.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (
    typeof password !== 'string' ||
    password.length === 0 ||
    password.length > MAX_PASSWORD_LENGTH ||
    typeof storedHash !== 'string'
  ) {
    return false;
  }

  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') {
    return false;
  }

  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const saltHex = parts[4];
  const expectedHex = parts[5];

  if (
    !Number.isInteger(N) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    N < 1024 ||
    r < 1 ||
    p < 1 ||
    !saltHex ||
    !expectedHex
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const expectedBuffer = Buffer.from(expectedHex, 'hex');
  if (salt.length === 0 || expectedBuffer.length === 0) {
    return false;
  }

  try {
    const derivedKey = await deriveScryptKey(
      password,
      salt,
      N,
      r,
      p,
      expectedBuffer.length
    );

    if (derivedKey.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(derivedKey, expectedBuffer);
  } catch {
    return false;
  }
}

export async function simulatePasswordCheckDelay(
  password: string
): Promise<void> {
  const dummySalt = Buffer.alloc(SALT_BYTES, 0);
  await deriveScryptKey(
    password.slice(0, MAX_PASSWORD_LENGTH),
    dummySalt,
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    KEY_LENGTH
  );
}

export function verifySecretConstantTime(
  input: string,
  expected: string
): boolean {
  const inputDigest = createHash('sha256').update(input, 'utf8').digest();
  const expectedDigest = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(inputDigest, expectedDigest);
}
