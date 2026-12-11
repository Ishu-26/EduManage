import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../src/middleware/auth.ts';
import { HttpError } from '../middleware/errorHandler.ts';
import {
  createStudent,
  deleteStudentById,
  findAllStudents,
  findStudentById,
  findStudentProfileForUser,
  StudentWriteInput,
  updateStudentById,
} from '../repositories/studentRepository.ts';

export async function getStudents(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().slice(0, 100)
        : undefined;
    const course =
      typeof req.query.course === 'string'
        ? req.query.course.trim().slice(0, 120)
        : undefined;
    const status =
      typeof req.query.status === 'string'
        ? req.query.status.trim().slice(0, 30)
        : undefined;

    const students = await findAllStudents({ search, course, status });
    res.status(200).json({ students });
  } catch (error) {
    next(error);
  }
}

export async function getStudentById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const student = await findStudentById(id);
    if (!student) {
      next(new HttpError(404, 'Student not found.'));
      return;
    }
    res.status(200).json({ student });
  } catch (error) {
    next(error);
  }
}

export async function createStudentHandler(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const student = await createStudent(req.body as StudentWriteInput);
    res.status(201).json({ student });
  } catch (error) {
    next(error);
  }
}

export async function updateStudentHandler(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const updated = await updateStudentById(id, req.body as StudentWriteInput);
    if (!updated) {
      next(new HttpError(404, 'Student not found.'));
      return;
    }
    res.status(200).json({ student: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteStudentHandler(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const deleted = await deleteStudentById(id);
    if (!deleted) {
      next(new HttpError(404, 'Student not found.'));
      return;
    }
    res.status(200).json({
      message: 'Student deleted successfully.',
      student: deleted,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOwnStudentProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      next(new HttpError(401, 'Unauthorized: Authentication required.'));
      return;
    }

    const profile = await findStudentProfileForUser({
      userId: req.user.userId,
      email: req.user.email,
      emailVerified: req.user.emailVerified,
    });

    res.status(200).json({
      profile,
      account: {
        uid: req.user.uid,
        email: req.user.email,
        displayName: req.user.displayName,
        role: req.user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}
