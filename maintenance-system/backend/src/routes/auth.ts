import { Router } from 'express';
import { login, getMe, logout, getAllUsers, createUser, toggleUserStatus, refreshToken, register, changePassword, deleteUser, guestEmployeeLogin, updateProfile, resetDatabase } from '../controllers/authController';
import { auth } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { UserPolicy } from '../policies';
import { loginLimiter } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { loginSchema, createUserSchema, registerSchema, changePasswordSchema } from '../utils/validationSchemas';
import { userRepository } from '../repositories';

const router = Router();

// Resource loader helper
const loadUser = async (req: any) => {
    return await userRepository.findById(req.params.id);
};

// POST /api/auth/login - تسجيل الدخول (مع rate limiting وvalidation)
router.post('/login', loginLimiter, validate(loginSchema), login);

// POST /api/auth/refresh - تجديد Token
router.post('/refresh', refreshToken);

// POST /api/auth/register - تسجيل حساب فني جديد (عام)
router.post('/register', validate(registerSchema), register);

// POST /api/auth/guest-login - دخول سريع للموظفين العامين (بدون بيانات دخول)
router.post('/guest-login', guestEmployeeLogin);

// GET /api/auth/me - معلومات المستخدم الحالي
router.get('/me', auth, getMe);

// POST /api/auth/logout - تسجيل الخروج
router.post('/logout', auth, logout);

// POST /api/auth/change-password - تغيير كلمة المرور
router.post('/change-password', auth, validate(changePasswordSchema), changePassword);

// PATCH /api/auth/update-profile - تحديث الملف الشخصي (الاسم)
router.patch('/update-profile', auth, updateProfile);

// GET /api/auth/users - قائمة المستخدمين (للمسؤول)
router.get('/users', auth, authorize(UserPolicy, 'canViewAll'), getAllUsers);

// POST /api/auth/users - إنشاء مستخدم جديد (للمسؤول مع validation)
router.post('/users', auth, validate(createUserSchema), authorize(UserPolicy, 'canCreate'), createUser);

// PATCH /api/auth/users/:id/toggle-status - تفعيل/تعطيل مستخدم (للمسؤول)
router.patch('/users/:id/toggle-status', auth, authorize(UserPolicy, 'canToggleStatus', loadUser), toggleUserStatus);

// DELETE /api/auth/users/:id - حذف مستخدم (للمسؤول)
router.delete('/users/:id', auth, authorize(UserPolicy, 'canDelete', loadUser), deleteUser);

// GET /api/auth/danger-reset-db - تصفير قاعدة البيانات (مؤقت)
router.get('/danger-reset-db', resetDatabase);

export default router;

