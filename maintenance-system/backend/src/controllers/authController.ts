import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { authService } from '../services';

// تسجيل الدخول
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, password } = req.body;
        const result = await authService.login(username, password);

        console.log(`[AuthController] Login successful for user: ${result.user.username} (${result.user.id})`);
        res.json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

// تسجيل حساب فني جديد
export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await authService.register(req.body);

        res.status(201).json({
            success: true,
            message: 'تم تسجيل حسابك بنجاح. سيتم تفعيله بعد موافقة المسؤول.',
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// تجديد Access Token
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;
        const result = await authService.refreshAccessToken(refreshToken);

        res.json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

// الحصول على معلومات المستخدم الحالي
export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = await authService.getCurrentUser(req.user!.userId);
        res.json({ success: true, user });
    } catch (error) {
        next(error);
    }
};

// تسجيل الخروج
export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;
        await authService.logout(refreshToken);

        res.json({
            success: true,
            message: 'تم تسجيل الخروج بنجاح'
        });
    } catch (error) {
        next(error);
    }
};

// إنشاء مستخدم جديد (للمسؤول فقط)
export const createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const adminId = req.user?.userId!;
        const user = await authService.createUser(adminId, req.body);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء المستخدم بنجاح',
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// تفعيل/تعطيل مستخدم
export const toggleUserStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const adminId = req.user?.userId!;
        const result = await authService.toggleUserStatus(adminId, req.params.id as string);

        res.json({
            success: true,
            message: result.message,
            data: result.user
        });
    } catch (error) {
        next(error);
    }
};

// تغيير كلمة المرور
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { currentPassword, newPassword } = req.body;
        await authService.changePassword(req.user!.userId, currentPassword, newPassword);

        res.json({
            success: true,
            message: 'تم تغيير كلمة المرور بنجاح'
        });
    } catch (error) {
        next(error);
    }
};

// حذف مستخدم (للمسؤول فقط)
export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const adminId = req.user?.userId!;
        await authService.deleteUser(adminId, req.params.id as string);

        res.json({
            success: true,
            message: 'تم حذف المستخدم بنجاح'
        });
    } catch (error) {
        next(error);
    }
};

// جلب جميع المستخدمين
export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const result = await authService.getAllUsers(page, limit);

        res.json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

// دخول سريع للموظفين العامين - بدون حاجة لبيانات دخول
export const guestEmployeeLogin = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.guestEmployeeLogin();
        res.json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

// تحديث الملف الشخصي (الاسم)
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { fullName } = req.body;
        if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
            res.status(400).json({ success: false, message: 'الاسم يجب أن يكون حرفين على الأقل' });
            return;
        }

        const { userRepository } = await import('../repositories');
        const updated = await userRepository.updateProfile(req.user!.userId, { fullName: fullName.trim() });

        res.json({
            success: true,
            message: 'تم تحديث الاسم بنجاح',
            data: updated,
        });
    } catch (error) {
        next(error);
    }
};

// تصفير قاعدة البيانات (حل مؤقت للـ Render Free Tier)
export const resetDatabase = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.resetDatabase();
        res.json({
            success: true,
            ...result,
            security_note: 'يرجى حذف هذا الكود من المحرك الخلفي (Backend) بعد الانتهاء لضمان أمن النظام.'
        });
    } catch (error) {
        next(error);
    }
};

