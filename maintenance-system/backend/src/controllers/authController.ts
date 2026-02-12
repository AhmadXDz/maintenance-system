import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError } from '../utils/customErrors';
import { AuthRequest } from '../middleware/auth';
import { getPaginationParams, createPaginationResponse } from '../utils/paginationHelper';

// تسجيل الدخول
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            throw new BadRequestError('يرجى إدخال اسم المستخدم وكلمة المرور');
        }

        // البحث عن المستخدم (بالاسم أو البريد الإلكتروني - غير حساس لحالة الأحرف)
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { username: { equals: username, mode: 'insensitive' } },
                    { email: { equals: username, mode: 'insensitive' } },
                ],
            },
        });

        if (!user) {
            throw new UnauthorizedError('اسم المستخدم أو كلمة المرور غير صحيحة');
        }

        // التحقق من كلمة المرور
        const isPasswordValid = await comparePassword(password, user.password);

        if (!isPasswordValid) {
            throw new UnauthorizedError('اسم المستخدم أو كلمة المرور غير صحيحة');
        }

        // التحقق من المستخدم نشط
        if (!user.isActive) {
            throw new ForbiddenError('حسابك قيد الانتظار حالياً. يرجى انتظار تفعيل الحساب من قبل المسؤول.');
        }

        // إنشاء Tokens
        const accessToken = generateToken({
            userId: user.id,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            userId: user.id,
            role: user.role,
        });

        // حفظ Refresh Token في قاعدة البيانات
        // نحسب تاريخ الانتهاء (30 يوم من الآن)
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            },
        });

        // إرجاع المعلومات
        console.log(`[AuthController] Login successful for user: ${user.username} (${user.id})`);
        res.json({
            success: true,
            token: accessToken,
            refreshToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                department: user.department,
                phone: user.phone,
            },
        });
    } catch (error) {
        next(error);
    }
};

// تسجيل حساب فني جديد (عام - بدون حماية)
export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, email, password, fullName, department, phone } = req.body;

        if (!username || !password || !fullName) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        // التحقق من عدم وجود مستخدم بنفس الاسم
        const existingUser = await prisma.user.findFirst({
            where: {
                username: { equals: username, mode: 'insensitive' }
            },
        });

        if (existingUser) {
            throw new ConflictError('اسم المستخدم مستخدم بالفعل');
        }

        const hashedPassword = await hashPassword(password);

        // Generate email from username if not provided
        const generatedEmail = `${username}@maintenance.local`;

        const user = await prisma.user.create({
            data: {
                username,
                email: generatedEmail,
                password: hashedPassword,
                fullName,
                role: UserRole.TECHNICIAN, // التسجيل الذاتي للفنيين فقط
                department: 'قسم الصيانة - دائرة الهندسة', // القسم الافتراضي لجميع الفنيين
                phone,
                isActive: false, // الحساب يدخل في حالة انتظار الموافقة
            },
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                department: true,
            },
        });

        console.log(`[AuthController] New technician registered: ${user.username} (${user.id})`);
        res.status(201).json({ success: true, message: 'تم إنشاء الحساب بنجاح', data: user });
    } catch (error) {
        next(error);
    }
};

// تجديد Token
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new BadRequestError('Refresh Token مطلوب');
        }

        // التحقق من صحة التوكن
        let payload;
        try {
            payload = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw new UnauthorizedError('Refresh Token غير صالح أو منتهي الصلاحية');
        }

        // البحث عن التوكن في قاعدة البيانات
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true },
        });

        if (!storedToken) {
            throw new UnauthorizedError('Refresh Token غير صالح');
        }

        // التحقق من تاريخ الانتهاء في قاعدة البيانات
        if (storedToken.expiresAt < new Date()) {
            await prisma.refreshToken.delete({ where: { token: refreshToken } });
            throw new UnauthorizedError('Refresh Token منتهي الصلاحية');
        }

        // إنشاء Access Token جديد
        const newAccessToken = generateToken({
            userId: storedToken.user.id,
            role: storedToken.user.role as string,
        });

        // (اختياري) تدوير Refresh Token: حذف القديم وإنشاء جديد
        // هنا سنكتفي بإرجاع Access Token جديد
        
        res.json({
            success: true,
            token: newAccessToken,
        });
    } catch (error) {
        next(error);
    }
};

// الحصول على معلومات المستخدم الحالي
export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.userId },
            select: {
                id: true,
                username: true,
                email: true,
                fullName: true,
                role: true,
                department: true,
                phone: true,
                isActive: true,
                createdAt: true,
            },
        });

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        res.json({ success: true, user });
    } catch (error) {
        next(error);
    }
};

// تسجيل الخروج
export const logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.body;

        if (refreshToken) {
            // حذف Refresh Token المحدد
            await prisma.refreshToken.deleteMany({
                where: { token: refreshToken },
            });
        }
        
        // يمكن أيضاً حذف جميع التوكنز الخاصة بالمستخدم إذا أردنا تسجيل الخروج من جميع الأجهزة
        // await prisma.refreshToken.deleteMany({ where: { userId: req.user!.userId } });

        res.json({ success: true, message: 'تم تسجيل الخروج بنجاح' });
    } catch (error) {
        next(error);
    }
};

// الحصول على قائمة المستخدمين (للمسؤول)
export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPaginationParams(req.query.page as string, req.query.limit as string);

        const [users, total] = await prisma.$transaction([
            prisma.user.findMany({
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    username: true,
                    fullName: true,
                    email: true,
                    role: true,
                    department: true,
                    isActive: true,
                    createdAt: true
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.user.count()
        ]);

        res.json({
            success: true,
            ...createPaginationResponse(users, total, { page, limit, skip: (page - 1) * limit })
        });
    } catch (error) {
        next(error);
    }
};

// إنشاء مستخدم جديد (للمسؤول)
export const createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { username, email, password, fullName, role, department, phone } = req.body;

        if (!username || !password || !fullName || !role) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        // Generate email from username if not provided
        const finalEmail = email || `${username}@maintenance.local`;

        // التحقق من عدم وجود مستخدم بنفس الاسم أو البريد
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { username: { equals: username, mode: 'insensitive' } },
                    { email: { equals: finalEmail, mode: 'insensitive' } },
                ],
            },
        });

        if (existingUser) {
            throw new ConflictError('اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل');
        }

        const hashedPassword = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                username,
                email: finalEmail,
                password: hashedPassword,
                fullName,
                role: role as UserRole,
                department,
                phone,
                isActive: true,
            },
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                department: true,
                isActive: true,
            },
        });

        res.status(201).json({ success: true, message: 'تم إنشاء المستخدم بنجاح', data: user });
    } catch (error) {
        next(error);
    }
};

// تفعيل/تعطيل مستخدم (للمسؤول)
export const toggleUserStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const user = await prisma.user.findUnique({ where: { id } });

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { isActive: !user.isActive },
            select: {
                id: true,
                username: true,
                fullName: true,
                isActive: true,
            },
        });

        res.json({
            success: true,
            message: updatedUser.isActive ? 'تم تفعيل الحساب بنجاح' : 'تم تعطيل الحساب بنجاح',
            data: updatedUser,
        });
    } catch (error) {
        next(error);
    }
};

// تغيير كلمة المرور
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user!.userId;

        const user = await prisma.user.findUnique({ where: { id: userId } });

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        // التحقق من كلمة المرور الحالية
        const isPasswordValid = await comparePassword(currentPassword, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedError('كلمة المرور الحالية غير صحيحة');
        }

        // تشفير وحفظ كلمة المرور الجديدة
        const hashedPassword = await hashPassword(newPassword);

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword }
        });

        res.json({ success: true, message: 'تم تغيير كلمة المرور بنجاح' });
    } catch (error) {
        next(error);
    }
};

// حذف مستخدم (للمسؤول)
export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id: id as string },
            select: { username: true }
        });

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        // منع حذف الحسابات الأساسية
        if (['admin', 'employee'].includes(user.username.toLowerCase())) {
            throw new ForbiddenError('لا يمكن حذف الحسابات الأساسية للنظام');
        }

        // الحذف سيتم بشكل تسلسلي (Cascade) من Prisma للتعليقات والتوكنز وغيرها بناءً على Schema
        // السكيمة الحالية لديها onDelete: Cascade للـ RefreshTokens والـ Notifications والـ Comments
        await prisma.user.delete({
            where: { id: id as string },
        });

        res.json({
            success: true,
            message: 'تم حذف المستخدم وجميع بياناته المرتبطة بنجاح',
        });
    } catch (error) {
        next(error);
    }
};
