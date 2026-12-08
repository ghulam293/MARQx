import express from 'express';
import { register, login, getMe, unblockUser, googleLogin, forgotPassword, verifyResetOtp, resetPassword } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);
router.post('/unblock', authenticate, unblockUser);
router.get('/me', authenticate, getMe);

export default router;
