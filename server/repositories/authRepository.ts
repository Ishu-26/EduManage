import { eq, or } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db } from '../../src/db/index.ts';
import {
  AdminCredentialRecord,
  adminCredentials,
  students,
  UserRecord,
  UserRole,
  users,
} from '../../src/db/schema.ts';

export const PRIMARY_ADMIN_KEY = 'primary_admin';

export function normalizeRole(rawRole: string | null | undefined): UserRole {
  if (typeof rawRole === 'string' && rawRole.trim().toUpperCase() === 'ADMIN') {
    return 'ADMIN';
  }
  return 'STUDENT';
}

export async function syncFirebaseUserAndResolveRole(input: {
  uid: string;
  email: string;
  displayName?: string | null;
}): Promise<UserRecord> {
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const cleanedName = input.displayName?.trim() || null;

    const rows = await db
      .insert(users)
      .values({
        uid: input.uid,
        email: normalizedEmail,
        displayName: cleanedName,
        role: 'STUDENT',
      })
      .onConflictDoUpdate({
        target: users.uid,
        // Never overwrite `role` during upsert so existing ADMIN accounts retain ADMIN
        // and users can never self-assign ADMIN via Google Sign-In.
        set: {
          email: normalizedEmail,
          ...(cleanedName ? { displayName: cleanedName } : {}),
        },
      })
      .returning();

    return rows[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function findUserByUid(uid: string): Promise<UserRecord | null> {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to look up user by uid:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to look up user by email:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function createStudentEmailUser(input: {
  email: string;
  displayName: string;
  passwordHash: string;
}): Promise<UserRecord> {
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const uid = `student:${randomUUID()}`;

    const rows = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: input.displayName.trim(),
        passwordHash: input.passwordHash,
        // Role is strictly server-assigned and cannot be overridden by callers.
        role: 'STUDENT',
      })
      .returning();

    return rows[0];
  } catch (error) {
    console.error('Failed to create student user account:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function hasClaimedAdminAccount(): Promise<boolean> {
  try {
    const rows = await db
      .select({ id: adminCredentials.id })
      .from(adminCredentials)
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error('Failed to check admin account status:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function findAdminCredentialByEmail(
  email: string
): Promise<AdminCredentialRecord | null> {
  try {
    const rows = await db
      .select()
      .from(adminCredentials)
      .where(eq(adminCredentials.email, email.trim().toLowerCase()))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to lookup admin credential:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function claimPrimaryAdminAccount(input: {
  email: string;
  displayName: string;
  passwordHash: string;
}): Promise<AdminCredentialRecord | null> {
  try {
    const rows = await db
      .insert(adminCredentials)
      .values({
        accountKey: PRIMARY_ADMIN_KEY,
        email: input.email.trim().toLowerCase(),
        displayName: input.displayName,
        passwordHash: input.passwordHash,
        role: 'ADMIN',
      })
      .onConflictDoNothing({ target: adminCredentials.accountKey })
      .returning();

    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to store admin credentials:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function ensureDemoStudentAccount(): Promise<UserRecord> {
  const demoUid = 'demo:student';
  const demoEmail = 'demo.student@edumanage.edu';
  const demoName = 'Aarav Sharma (Demo)';
  const demoStudentCode = 'STU-DEMO-001';

  try {
    const userRows = await db
      .insert(users)
      .values({
        uid: demoUid,
        email: demoEmail,
        displayName: demoName,
        role: 'STUDENT',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: demoEmail,
          displayName: demoName,
        },
      })
      .returning();

    const demoUser = userRows[0];

    const linkedRows = await db
      .select({ id: students.id })
      .from(students)
      .where(eq(students.userId, demoUser.id))
      .limit(1);

    if (linkedRows.length === 0) {
      const existingRows = await db
        .select({ id: students.id, userId: students.userId })
        .from(students)
        .where(
          or(
            eq(students.email, demoEmail),
            eq(students.studentCode, demoStudentCode)
          )
        )
        .limit(1);

      if (existingRows[0]) {
        if (existingRows[0].userId === null) {
          await db
            .update(students)
            .set({ userId: demoUser.id, updatedAt: new Date() })
            .where(eq(students.id, existingRows[0].id));
        }
      } else {
        await db
          .insert(students)
          .values({
            userId: demoUser.id,
            studentCode: demoStudentCode,
            fullName: demoName,
            email: demoEmail,
            course: 'B.Tech Computer Science',
            year: 3,
            status: 'Active',
            enrolledDate: '2024-08-12',
          })
          .onConflictDoNothing();
      }
    }

    return demoUser;
  } catch (error) {
    console.error('Failed to initialize demo student account:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}
