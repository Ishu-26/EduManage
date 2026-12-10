import { and, desc, eq, ilike, or, SQL } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  NewStudentRecord,
  StudentRecord,
  students,
  users,
} from '../../src/db/schema.ts';

export interface StudentQueryFilters {
  search?: string;
  course?: string;
  status?: string;
}

export class DuplicateStudentError extends Error {
  constructor(message = 'A student with this Student ID or email already exists.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'DuplicateStudentError';
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as { code?: unknown; cause?: { code?: unknown } };
  return errObj.code === '23505' || errObj.cause?.code === '23505';
}

export async function syncAuthenticatedUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export async function findAllStudents(
  filters: StudentQueryFilters = {}
): Promise<StudentRecord[]> {
  try {
    const conditions: SQL[] = [];

    if (filters.course && filters.course !== 'All') {
      conditions.push(eq(students.course, filters.course));
    }

    if (filters.status && filters.status !== 'All') {
      conditions.push(eq(students.status, filters.status));
    }

    if (filters.search) {
      const pattern = `%${escapeLikePattern(filters.search)}%`;
      const searchCondition = or(
        ilike(students.fullName, pattern),
        ilike(students.studentCode, pattern),
        ilike(students.email, pattern),
        ilike(students.course, pattern)
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }

    const baseQuery = db.select().from(students);
    const filteredQuery =
      conditions.length > 0 ? baseQuery.where(and(...conditions)) : baseQuery;

    return await filteredQuery.orderBy(
      desc(students.enrolledDate),
      desc(students.id)
    );
  } catch (error) {
    console.error('Failed to fetch students from database:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function findStudentById(
  id: number
): Promise<StudentRecord | null> {
  try {
    const rows = await db
      .select()
      .from(students)
      .where(eq(students.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to fetch student by id:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export type StudentWriteInput = Pick<
  NewStudentRecord,
  'studentCode' | 'fullName' | 'email' | 'course' | 'year' | 'status' | 'enrolledDate'
>;

export async function createStudent(
  data: StudentWriteInput
): Promise<StudentRecord> {
  try {
    const rows = await db
      .insert(students)
      .values({
        studentCode: data.studentCode,
        fullName: data.fullName,
        email: data.email,
        course: data.course,
        year: data.year,
        status: data.status ?? 'Active',
        enrolledDate: data.enrolledDate,
      })
      .returning();
    return rows[0];
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateStudentError(
        'A student with this Student ID or email already exists.',
        { cause: error }
      );
    }
    console.error('Failed to create student in database:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function updateStudentById(
  id: number,
  data: StudentWriteInput
): Promise<StudentRecord | null> {
  try {
    const rows = await db
      .update(students)
      .set({
        studentCode: data.studentCode,
        fullName: data.fullName,
        email: data.email,
        course: data.course,
        year: data.year,
        status: data.status ?? 'Active',
        enrolledDate: data.enrolledDate,
        updatedAt: new Date(),
      })
      .where(eq(students.id, id))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateStudentError(
        'A student with this Student ID or email already exists.',
        { cause: error }
      );
    }
    console.error('Failed to update student in database:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function deleteStudentById(
  id: number
): Promise<StudentRecord | null> {
  try {
    const rows = await db
      .delete(students)
      .where(eq(students.id, id))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to delete student from database:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}
