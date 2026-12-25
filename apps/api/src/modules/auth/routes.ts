import { Router } from 'express';
import {
  choosePassword,
  forgotPassword,
  setLanguage,
  userLogin,
  userLogout,
  userRegister,
} from './controllers';
import {
  accountLimiter,
  loginLimiter,
  resetEmailLimiter,
  signupLimiter,
} from '../../lib/rateLimits';

const router = Router();

router.post('/register', signupLimiter, userRegister);
router.post('/login', loginLimiter, accountLimiter, userLogin);
router.post('/logout', userLogout);
router.post(
  '/forgot-password',
  signupLimiter,
  resetEmailLimiter,
  forgotPassword
);
router.post('/reset-password', loginLimiter, choosePassword);
router.put('/language', setLanguage);

export default router;
