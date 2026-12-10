import type { Response } from 'express';
import type { AuthRequest } from '../../src/middleware/auth.ts';
import {
  createStudent,
  deleteStudentById,
  DuplicateStudentError,
  findAllStudents,
  findStudentById,
  StudentWriteInput,
  syncAuthenticatedUser,
  updateStudentById,
} from '../repositories/studentRepository.ts';

function parseStudentId(rawId: string | string[] | undefined): number | null {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function extractStudentInput(body: unknown): StudentWriteInput | null {
  if (!body || typeof body !== 'object') return null;
  const payload = body as Record<string, unknown>;

  if (
    typeof payload.studentCode !== 'string' ||
    typeof payload.fullName !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.course !== 'string' ||
    typeof payload.enrolledDate !== 'string'
  ) {
    return null;
  }

  const parsedYear = Number(payload.year);
  if (!Number.isInteger(parsedYear)) {
    return null;
  }

  return {
    studentCode: payload.studentCode.trim(),
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    course: payload.course.trim(),
    year: parsedYear,
    status:
      typeof payload.status === 'string' && payload.status.trim()
        ? payload.status.trim()
        : 'Active',
    enrolledDate: payload.enrolledDate.trim(),
  };
}

export async function getStudents(req: AuthRequest, res: Response) {
  try {
    if (req.user) {
      await syncAuthenticatedUser(req.user.uid, req.user.email ?? '');
    }
    const students = await findAllStudents();
    res.status(200).json({ students });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch students.';
    res.status(500).json({ error: message });
  }
}

export async function getStudentById(req: AuthRequest, res: Response) {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'Invalid student ID.' });
    return;
  }

  try {
    const student = await findStudentById(id);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.status(200).json({ student });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch student.';
    res.status(500).json({ error: message });
  }
}

export async function createStudentHandler(req: AuthRequest, res: Response) {
  const input = extractStudentInput(req.body);
  if (
    !input ||
    !input.studentCode ||
    !input.fullName ||
    !input.email ||
    !input.course ||
    !input.enrolledDate
  ) {
    res.status(400).json({
      error:
        'Missing or invalid student fields (studentCode, fullName, email, course, year, enrolledDate).',
    });
    return;
  }

  try {
    if (req.user) {
      await syncAuthenticatedUser(req.user.uid, req.user.email ?? '');
    }
    const student = await createStudent(input);
    res.status(201).json({ student });
  } catch (error) {
    if (error instanceof DuplicateStudentError) {
      res.status(409).json({ error: error.message });
      return;
    }
    const message =
      error instanceof Error ? error.message : 'Failed to create student.';
    res.status(500).json({ error: message });
  }
}

export async function updateStudentHandler(req: AuthRequest, res: Response) {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'Invalid student ID.' });
    return;
  }

  const input = extractStudentInput(req.body);
  if (
    !input ||
    !input.studentCode ||
    !input.fullName ||
    !input.email ||
    !input.course ||
    !input.enrolledDate
  ) {
    res.status(400).json({
      error:
        'Missing or invalid student fields (studentCode, fullName, email, course, year, enrolledDate).',
    });
    return;
  }

  try {
    const updated = await updateStudentById(id, input);
    if (!updated) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.status(200).json({ student: updated });
  } catch (error) {
    if (error instanceof DuplicateStudentError) {
      res.status(409).json({ error: error.message });
      return;
    }
    const message =
      error instanceof Error ? error.message : 'Failed to update student.';
    res.status(500).json({ error: message });
  }
}

export async function deleteStudentHandler(req: AuthRequest, res: Response) {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'Invalid student ID.' });
    return;
  }

  try {
    const deleted = await deleteStudentById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    res.status(200).json({
      message: 'Student deleted successfully.',
      student: deleted,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to delete student.';
    res.status(500).json({ error: message });
  }
}
