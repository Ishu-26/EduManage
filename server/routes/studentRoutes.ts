import { Router } from 'express';
import { requireAuth } from '../../src/middleware/auth.ts';
import {
  createStudentHandler,
  deleteStudentHandler,
  getStudentById,
  getStudents,
  updateStudentHandler,
} from '../controllers/studentController.ts';
import {
  validateStudentIdParam,
  validateStudentPayload,
} from '../middleware/validateStudent.ts';

const studentRouter = Router();

studentRouter.use(requireAuth);

studentRouter.get('/', getStudents);
studentRouter.get('/:id', validateStudentIdParam, getStudentById);
studentRouter.post('/', validateStudentPayload, createStudentHandler);
studentRouter.put(
  '/:id',
  validateStudentIdParam,
  validateStudentPayload,
  updateStudentHandler
);
studentRouter.delete('/:id', validateStudentIdParam, deleteStudentHandler);

export default studentRouter;
