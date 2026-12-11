import type { NextFunction, Request, Response } from 'express';
import type { AuthRequest } from '../../src/middleware/auth.ts';
import { HttpError } from '../middleware/errorHandler.ts';
import {
  claimPrimaryAdminAccount,
  createStudentEmailUser,
  ensureDemoStudentAccount,
  findAdminCredentialByEmail,
  findUserByEmail,
  hasClaimedAdminAccount,
  normalizeRole,
} from '../repositories/authRepository.ts';
import {
  findStudentByEmail,
  linkStudentToUserByCode,
} from '../repositories/studentRepository.ts';
import { signAdminToken } from '../utils/adminToken.ts';
import {
  hashPassword,
  simulatePasswordCheckDelay,
  verifyPassword,
  verifySecretConstantTime,
} from '../utils/password.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

function getEnvPasscode(): string {
  return process.env['ADMIN_PASSCODE']?.trim() || '';
}

function getEnvAdminEmail(): string {
  return process.env['ADMIN_EMAIL']?.trim().toLowerCase() || '';
}

export async function getAuthStatus(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const envConfigured = Boolean(getEnvPasscode());
    const hasClaimedAdmin = await hasClaimedAdminAccount();
    const demoEnabled = process.env['DISABLE_DEMO_LOGIN'] !== 'true';

    res.status(200).json({
      envConfigured,
      hasClaimedAdmin,
      requiresSetup: !envConfigured && !hasClaimedAdmin,
      demoEnabled,
    });
  } catch (error) {
    next(error);
  }
}

export async function setupPrimaryAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (getEnvPasscode()) {
      next(
        new HttpError(
          403,
          'Admin sign-in is already configured via environment secret.'
        )
      );
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const details: Record<string, string> = {};
    if (displayName.length < 2 || displayName.length > 80) {
      details.displayName = 'Full name must be between 2 and 80 characters.';
    }
    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      details.email = 'Please enter a valid admin email address.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      details.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (password.length > MAX_PASSWORD_LENGTH) {
      details.password = `Password must not exceed ${MAX_PASSWORD_LENGTH} characters.`;
    }

    if (Object.keys(details).length > 0) {
      next(new HttpError(400, 'Please fix the highlighted fields.', details));
      return;
    }

    const passwordHash = await hashPassword(password);
    const created = await claimPrimaryAdminAccount({
      email,
      displayName,
      passwordHash,
    });

    if (!created) {
      next(
        new HttpError(
          403,
          'An admin password has already been claimed. Please sign in instead.'
        )
      );
      return;
    }

    const uid = `admin:${created.id}`;
    const token = signAdminToken({
      sub: uid,
      email: created.email,
      name: created.displayName,
      role: 'ADMIN',
    });

    res.status(201).json({
      token,
      user: {
        uid,
        email: created.email,
        displayName: created.displayName,
        role: 'ADMIN',
        authMethod: 'password',
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const details: Record<string, string> = {};
    if (!EMAIL_REGEX.test(email)) {
      details.email = 'Please enter a valid email address.';
    }
    if (!password) {
      details.password = 'Password is required.';
    }

    if (Object.keys(details).length > 0) {
      next(new HttpError(400, 'Please enter your email and password.', details));
      return;
    }

    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      const envEmail = getEnvAdminEmail();
      const emailMatches = envEmail
        ? verifySecretConstantTime(email, envEmail)
        : true;
      const passwordMatches = verifySecretConstantTime(password, envPasscode);

      if (!emailMatches || !passwordMatches) {
        next(new HttpError(401, 'Invalid email or password.'));
        return;
      }

      const displayName = 'EduManage Admin';
      const uid = 'admin:env';
      const token = signAdminToken({
        sub: uid,
        email,
        name: displayName,
        role: 'ADMIN',
      });

      res.status(200).json({
        token,
        user: {
          uid,
          email,
          displayName,
          role: 'ADMIN',
          authMethod: 'password',
        },
      });
      return;
    }

    const admin = await findAdminCredentialByEmail(email);
    if (!admin) {
      await simulatePasswordCheckDelay(password);
      next(new HttpError(401, 'Invalid email or password.'));
      return;
    }

    const validPassword = await verifyPassword(password, admin.passwordHash);
    if (!validPassword) {
      next(new HttpError(401, 'Invalid email or password.'));
      return;
    }

    const uid = `admin:${admin.id}`;
    const token = signAdminToken({
      sub: uid,
      email: admin.email,
      name: admin.displayName,
      role: 'ADMIN',
    });

    res.status(200).json({
      token,
      user: {
        uid,
        email: admin.email,
        displayName: admin.displayName,
        role: 'ADMIN',
        authMethod: 'password',
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function registerStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const studentCode =
      typeof body.studentCode === 'string' ? body.studentCode.trim() : '';

    const details: Record<string, string> = {};
    if (displayName.length < 2 || displayName.length > 80) {
      details.displayName = 'Full name must be between 2 and 80 characters.';
    }
    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      details.email = 'Please enter a valid student email address.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      details.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (password.length > MAX_PASSWORD_LENGTH) {
      details.password = `Password must not exceed ${MAX_PASSWORD_LENGTH} characters.`;
    }

    if (Object.keys(details).length > 0) {
      next(new HttpError(400, 'Please fix the highlighted fields.', details));
      return;
    }

    const [existingAdmin, existingUser] = await Promise.all([
      findAdminCredentialByEmail(email),
      findUserByEmail(email),
    ]);

    if (existingAdmin || existingUser) {
      next(
        new HttpError(
          409,
          'An account with this email already exists. Please sign in instead.'
        )
      );
      return;
    }

    const existingStudent = await findStudentByEmail(email);
    if (existingStudent) {
      if (existingStudent.userId !== null) {
        next(
          new HttpError(
            409,
            'This student enrollment is already linked to an account.'
          )
        );
        return;
      }

      if (!studentCode) {
        next(
          new HttpError(400, 'Student ID is required to link your enrollment.', {
            studentCode:
              'An enrollment record exists for this email. Enter your Student ID to verify and link your account.',
          })
        );
        return;
      }

      if (
        existingStudent.studentCode.toLowerCase() !== studentCode.toLowerCase()
      ) {
        next(
          new HttpError(400, 'Please check your Student ID.', {
            studentCode:
              'Student ID does not match the enrollment record for this email.',
          })
        );
        return;
      }
    }

    const passwordHash = await hashPassword(password);
    const createdUser = await createStudentEmailUser({
      email,
      displayName,
      passwordHash,
    });

    if (existingStudent) {
      await linkStudentToUserByCode({
        studentId: existingStudent.id,
        userId: createdUser.id,
      });
    }

    const token = signAdminToken({
      sub: createdUser.uid,
      email: createdUser.email,
      name: createdUser.displayName || displayName,
      role: 'STUDENT',
    });

    res.status(201).json({
      token,
      user: {
        uid: createdUser.uid,
        email: createdUser.email,
        displayName: createdUser.displayName || displayName,
        role: 'STUDENT',
        authMethod: 'password',
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function loginStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const details: Record<string, string> = {};
    if (!EMAIL_REGEX.test(email)) {
      details.email = 'Please enter a valid email address.';
    }
    if (!password) {
      details.password = 'Password is required.';
    }

    if (Object.keys(details).length > 0) {
      next(new HttpError(400, 'Please enter your email and password.', details));
      return;
    }

    const user = await findUserByEmail(email);
    if (
      !user ||
      !user.passwordHash ||
      normalizeRole(user.role) !== 'STUDENT'
    ) {
      await simulatePasswordCheckDelay(password);
      next(new HttpError(401, 'Invalid email or password.'));
      return;
    }

    const validPassword = await verifyPassword(password, user.passwordHash);
    if (!validPassword) {
      next(new HttpError(401, 'Invalid email or password.'));
      return;
    }

    const displayName = user.displayName || 'EduManage Student';
    const token = signAdminToken({
      sub: user.uid,
      email: user.email,
      name: displayName,
      role: 'STUDENT',
    });

    res.status(200).json({
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName,
        role: 'STUDENT',
        authMethod: 'password',
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getCurrentAdmin(req: AuthRequest, res: Response) {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  res.status(200).json({
    user: {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      authMethod: user.authMethod,
    },
  });
}

export function logoutHandler(_req: Request, res: Response) {
  res.status(200).json({ message: 'Signed out successfully.' });
}

export async function loginDemoHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (process.env['DISABLE_DEMO_LOGIN'] === 'true') {
      next(new HttpError(403, 'Demo login is disabled in this environment.'));
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const requestedRole =
      typeof body.role === 'string' ? body.role.trim().toUpperCase() : '';

    if (requestedRole !== 'ADMIN' && requestedRole !== 'STUDENT') {
      next(
        new HttpError(400, 'Please choose a valid demo role (ADMIN or STUDENT).')
      );
      return;
    }

    if (requestedRole === 'ADMIN') {
      const uid = 'demo:admin';
      const email = 'demo.admin@edumanage.edu';
      const displayName = 'Demo Administrator';
      const token = signAdminToken({
        sub: uid,
        email,
        name: displayName,
        role: 'ADMIN',
      });

      res.status(200).json({
        token,
        user: {
          uid,
          email,
          displayName,
          role: 'ADMIN',
          authMethod: 'password',
        },
      });
      return;
    }

    const demoUser = await ensureDemoStudentAccount();
    const displayName = demoUser.displayName || 'Aarav Sharma (Demo)';
    const token = signAdminToken({
      sub: demoUser.uid,
      email: demoUser.email,
      name: displayName,
      role: 'STUDENT',
    });

    res.status(200).json({
      token,
      user: {
        uid: demoUser.uid,
        email: demoUser.email,
        displayName,
        role: 'STUDENT',
        authMethod: 'password',
      },
    });
  } catch (error) {
    next(error);
  }
}
