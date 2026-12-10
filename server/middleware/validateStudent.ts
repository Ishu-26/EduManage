import type { NextFunction, Request, Response } from 'express';
import { HttpError } from './errorHandler.ts';

const ALLOWED_STATUSES = ['Active', 'On Leave', 'Graduated'] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_CODE_PATTERN = /^[A-Za-z0-9-]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateString: string): boolean {
  if (!DATE_PATTERN.test(dateString)) return false;
  const [yearStr, monthStr, dayStr] = dateString.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function validateStudentIdParam(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const rawId = req.params.id;
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    next(new HttpError(400, 'Invalid student ID.'));
    return;
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    next(new HttpError(400, 'Invalid student ID.'));
    return;
  }

  next();
}

export function validateStudentPayload(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    next(new HttpError(400, 'Request body must be a JSON object.'));
    return;
  }

  const payload = req.body as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const studentCode =
    typeof payload.studentCode === 'string' ? payload.studentCode.trim() : '';
  if (!studentCode) {
    errors.studentCode = 'Student ID is required.';
  } else if (studentCode.length < 3 || studentCode.length > 32) {
    errors.studentCode = 'Student ID must be between 3 and 32 characters.';
  } else if (!STUDENT_CODE_PATTERN.test(studentCode)) {
    errors.studentCode =
      'Student ID may only contain letters, numbers, and hyphens.';
  }

  const fullName =
    typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full name must be 100 characters or fewer.';
  }

  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 150 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  const course =
    typeof payload.course === 'string' ? payload.course.trim() : '';
  if (!course || course.length < 2) {
    errors.course = 'Course name is required.';
  } else if (course.length > 120) {
    errors.course = 'Course name must be 120 characters or fewer.';
  }

  const parsedYear =
    typeof payload.year === 'number' || typeof payload.year === 'string'
      ? Number(payload.year)
      : NaN;
  if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 4) {
    errors.year = 'Academic year must be an integer between 1 and 4.';
  }

  const rawStatus =
    payload.status === undefined
      ? 'Active'
      : typeof payload.status === 'string'
        ? payload.status.trim()
        : '';
  if (
    !ALLOWED_STATUSES.includes(rawStatus as (typeof ALLOWED_STATUSES)[number])
  ) {
    errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`;
  }

  const enrolledDate =
    typeof payload.enrolledDate === 'string' ? payload.enrolledDate.trim() : '';
  if (!enrolledDate) {
    errors.enrolledDate = 'Enrollment date is required.';
  } else if (!isValidCalendarDate(enrolledDate)) {
    errors.enrolledDate =
      'Enrollment date must be a valid date in YYYY-MM-DD format.';
  }

  if (Object.keys(errors).length > 0) {
    next(new HttpError(400, 'Validation failed.', errors));
    return;
  }

  req.body = {
    studentCode,
    fullName,
    email,
    course,
    year: parsedYear,
    status: rawStatus,
    enrolledDate,
  };

  next();
}
