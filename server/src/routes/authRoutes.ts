import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  getSession,
  updateProfile,
  forgotPassword,
  verifyOtp,
  resetPassword,
  getGoogleConfig,
  startGoogleOAuth,
  googleOAuthCallback,
  googleTokenLogin,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.get('/session', authenticate, getSession);
router.patch('/profile', authenticate, updateProfile);

// Google OAuth 2.0 / OIDC Authentication
router.get('/google/config', getGoogleConfig);
router.get('/google', startGoogleOAuth);
router.get('/google/callback', googleOAuthCallback);
router.post('/google', authRateLimiter, googleTokenLogin);

// Password Reset Flow with OTP & Brevo Email verification
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/verify-otp', authRateLimiter, verifyOtp);
router.post('/reset-password', authRateLimiter, resetPassword);

export default router;

