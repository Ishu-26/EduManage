import { Router } from 'express';
import { requireAuth } from '../../src/middleware/auth.ts';
import {
  getAuthStatus,
  getCurrentAdmin,
  loginAdmin,
  loginDemoHandler,
  loginStudent,
  logoutHandler,
  registerStudent,
  setupPrimaryAdmin,
} from '../controllers/authController.ts';
import { authRateLimiter } from '../middleware/rateLimit.ts';

const authRouter = Router();

authRouter.get('/status', getAuthStatus);
authRouter.post('/setup', authRateLimiter, setupPrimaryAdmin);
authRouter.post('/login', authRateLimiter, loginAdmin);
authRouter.post('/demo', authRateLimiter, loginDemoHandler);
authRouter.post('/student/register', authRateLimiter, registerStudent);
authRouter.post('/student/login', authRateLimiter, loginStudent);
authRouter.post('/logout', logoutHandler);
authRouter.get('/me', requireAuth, getCurrentAdmin);

export default authRouter;
