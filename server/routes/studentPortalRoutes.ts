import { Router } from 'express';
import { requireAuth, requireRole } from '../../src/middleware/auth.ts';
import { getOwnStudentProfile } from '../controllers/studentController.ts';

const studentPortalRouter = Router();

studentPortalRouter.use(requireAuth, requireRole('STUDENT'));

studentPortalRouter.get('/profile', getOwnStudentProfile);

export default studentPortalRouter;
