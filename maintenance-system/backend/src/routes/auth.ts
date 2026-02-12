import { Router } from 'express';
import { login, getMe, logout, getAllUsers, createUser, toggleUserStatus, refreshToken, register, changePassword } from '../controllers/authController';
import { auth, roleCheck } from '../middleware/auth';
import { loginLimiter } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { loginSchema, createUserSchema, registerSchema, changePasswordSchema } from '../utils/validationSchemas';

const router = Router();

// POST /api/auth/login - تسجيل الدخول (مع rate limiting وvalidation)
router.post('/login', loginLimiter, validate(loginSchema), login);

// POST /api/auth/refresh - تجديد Token
router.post('/refresh', refreshToken);

// POST /api/auth/register - تسجيل حساب فني جديد (عام)
router.post('/register', validate(registerSchema), register);

// GET /api/auth/me - معلومات المستخدم الحالي
router.get('/me', auth, getMe);

// POST /api/auth/logout - تسجيل الخروج
router.post('/logout', auth, logout);

// POST /api/auth/change-password - تغيير كلمة المرور
router.post('/change-password', auth, validate(changePasswordSchema), changePassword);

// GET /api/auth/users - قائمة المستخدمين (للمسؤول)
router.get('/users', auth, roleCheck('ADMIN'), getAllUsers);

// POST /api/auth/users - إنشاء مستخدم جديد (للمسؤول مع validation)
router.post('/users', auth, roleCheck('ADMIN'), validate(createUserSchema), createUser);

// PATCH /api/auth/users/:id/toggle-status - تفعيل/تعطيل مستخدم (للمسؤول)
router.patch('/users/:id/toggle-status', auth, roleCheck('ADMIN'), toggleUserStatus);

export default router;
