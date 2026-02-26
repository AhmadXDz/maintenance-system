import { UserRole } from '@prisma/client';
import { userRepository, CreateUserData } from '../repositories';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError
} from '../utils/customErrors';
import prisma from '../config/database';
import { auditService } from './AuditService';

/**
 * Auth Service
 * مسؤول عن منطق المصادقة والتفويض
 */
export class AuthService {
    /**
     * تسجيل الدخول
     */
    async login(username: string, password: string) {
        if (!username || !password) {
            throw new BadRequestError('يرجى إدخال اسم المستخدم وكلمة المرور');
        }

        // البحث عن المستخدم
        const user = await userRepository.findByUsernameOrEmail(username);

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
            role: user.role
        });

        const refreshToken = generateRefreshToken({
            userId: user.id,
            role: user.role
        });

        // حفظ Refresh Token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt
            }
        });

        return {
            token: accessToken,
            refreshToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                department: user.department,
                phone: user.phone
            }
        };
    }

    /**
     * تسجيل حساب فني جديد
     */
    async register(data: {
        username: string;
        email?: string;
        password: string;
        fullName: string;
        department?: string;
        phone?: string;
    }) {
        if (!data.username || !data.password || !data.fullName) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        // التحقق من عدم وجود مستخدم بنفس الاسم
        const existingUser = await userRepository.findByUsername(data.username);

        if (existingUser) {
            throw new ConflictError('اسم المستخدم مستخدم بالفعل');
        }

        const hashedPassword = await hashPassword(data.password);
        const generatedEmail = data.email || `${data.username}@maintenance.local`;

        const user = await userRepository.create({
            username: data.username,
            email: generatedEmail,
            password: hashedPassword,
            fullName: data.fullName,
            role: UserRole.TECHNICIAN,
            department: data.department || 'قسم الصيانة - دائرة الهندسة',
            phone: data.phone,
            isActive: false // Pending approval
        });

        return user;
    }

    /**
     * تجديد Access Token مع Refresh Token Rotation
     * عند كل استخدام يتم حذف الـ token القديم وإنشاء زوج جديد
     */
    async refreshAccessToken(refreshToken: string) {
        if (!refreshToken) {
            throw new BadRequestError('Refresh Token مطلوب');
        }

        // التحقق من صحة التوكن
        try {
            verifyRefreshToken(refreshToken);
        } catch {
            throw new UnauthorizedError('Refresh Token غير صالح أو منتهي الصلاحية');
        }

        // البحث عن التوكن في قاعدة البيانات
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true }
        });

        if (!storedToken) {
            // Token not found - possible replay attack, log it
            throw new UnauthorizedError('Refresh Token غير صالح أو تم استخدامه مسبقاً');
        }

        // التحقق من تاريخ الانتهاء
        if (storedToken.expiresAt < new Date()) {
            await prisma.refreshToken.delete({ where: { token: refreshToken } });
            throw new UnauthorizedError('Refresh Token منتهي الصلاحية');
        }

        // *** Token Rotation ***
        // حذف الـ token القديم فوراً لمنع إعادة الاستخدام
        await prisma.refreshToken.delete({ where: { token: refreshToken } });

        // إنشاء Access Token جديد
        const newAccessToken = generateToken({
            userId: storedToken.user.id,
            role: storedToken.user.role as string
        });

        // إنشاء Refresh Token جديد وتخزينه
        const { generateRefreshToken } = await import('../utils/jwt');
        const newRefreshToken = generateRefreshToken({ userId: storedToken.user.id, role: storedToken.user.role as string });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 أيام

        await prisma.refreshToken.create({
            data: {
                token: newRefreshToken,
                userId: storedToken.user.id,
                expiresAt
            }
        });

        return { token: newAccessToken, refreshToken: newRefreshToken };
    }

    /**
     * الحصول على معلومات المستخدم الحالي
     */
    async getCurrentUser(userId: string) {
        const user = await userRepository.findById(userId);

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        return user;
    }

    /**
     * تسجيل الخروج
     */
    async logout(refreshToken?: string) {
        if (refreshToken) {
            await prisma.refreshToken.deleteMany({
                where: { token: refreshToken }
            });
        }
    }

    /**
     * إنشاء مستخدم جديد (للمسؤول)
     */
    async createUser(adminId: string, data: {
        username: string;
        email?: string;
        password: string;
        fullName: string;
        role: UserRole;
        department?: string;
        phone?: string;
    }) {
        if (!data.username || !data.password || !data.fullName || !data.role) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        const finalEmail = data.email || `${data.username}@maintenance.local`;

        // التحقق من عدم وجود مستخدم بنفس الاسم أو البريد
        const existingUser = await userRepository.findByUsernameOrEmail(data.username);

        if (existingUser) {
            throw new ConflictError('اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل');
        }

        const hashedPassword = await hashPassword(data.password);

        const user = await userRepository.create({
            username: data.username,
            email: finalEmail,
            password: hashedPassword,
            fullName: data.fullName,
            role: data.role,
            department: data.department,
            phone: data.phone,
            isActive: true
        });

        // Audit log
        await auditService.log({
            userId: adminId,
            action: 'CREATE_USER',
            entityType: 'User',
            entityId: user.id,
            newValue: {
                username: user.username,
                role: user.role,
                department: user.department
            }
        });

        return user;
    }

    /**
     * تفعيل/تعطيل مستخدم
     */
    async toggleUserStatus(adminId: string, userId: string) {
        const user = await userRepository.findById(userId);

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        // Toggle status
        const updatedUser = await userRepository.toggleStatus(userId, !user.isActive);

        // Audit log
        await auditService.log({
            userId: adminId,
            action: 'TOGGLE_USER_STATUS',
            entityType: 'User',
            entityId: userId,
            oldValue: { isActive: user.isActive },
            newValue: { isActive: !user.isActive }
        });

        return {
            user: updatedUser,
            message: updatedUser.isActive ? 'تم تفعيل الحساب بنجاح' : 'تم تعطيل الحساب بنجاح'
        };
    }

    /**
     * تغيير كلمة المرور
     */
    async changePassword(userId: string, currentPassword: string, newPassword: string) {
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
        await userRepository.updatePassword(userId, hashedPassword);

        // Audit log
        await auditService.log({
            userId,
            action: 'CHANGE_PASSWORD',
            entityType: 'User',
            entityId: userId
            // Don't log passwords!
        });

        return { message: 'تم تغيير كلمة المرور بنجاح' };
    }

    /**
     * حذف مستخدم
     */
    async deleteUser(adminId: string, userId: string) {
        const user = await userRepository.findById(userId);

        if (!user) {
            throw new NotFoundError('المستخدم غير موجود');
        }

        // منع حذف الحسابات الأساسية
        if (['admin', 'employee'].includes(user.username.toLowerCase())) {
            throw new ForbiddenError('لا يمكن حذف الحسابات الأساسية للنظام');
        }

        await userRepository.delete(userId);

        // Audit log
        await auditService.log({
            userId: adminId,
            action: 'DELETE_USER',
            entityType: 'User',
            entityId: userId,
            oldValue: {
                username: user.username,
                fullName: user.fullName,
                role: user.role
            }
        });

        return { message: 'تم حذف المستخدم بنجاح' };
    }

    /**
     * جلب جميع المستخدمين
     */
    async getAllUsers(page: number = 1, limit: number = 10) {
        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            userRepository.findMany({ skip, take: limit }),
            userRepository.count()
        ]);

        return {
            users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    /**
     * دخول سريع للموظفين - ينشئ حساب موظف عام تلقائياً إذا لم يوجد
     */
    async guestEmployeeLogin() {
        const GUEST_USERNAME = 'employee';
        const GUEST_PASSWORD = 'Employee@2024';

        // جلب أو إنشاء حساب الموظف العام
        let user = await userRepository.findByUsernameOrEmail(GUEST_USERNAME);

        if (!user) {
            // إنشاء الحساب تلقائياً
            const hashedPassword = await hashPassword(GUEST_PASSWORD);
            user = await prisma.user.create({
                data: {
                    username: GUEST_USERNAME,
                    email: 'employee@maintenance.local',
                    password: hashedPassword,
                    fullName: 'موظف عام',
                    role: UserRole.EMPLOYEE,
                    department: 'عام',
                    isActive: true,
                }
            });
        } else if (!user.isActive) {
            // تفعيل الحساب إذا كان معطلاً
            await prisma.user.update({
                where: { id: user.id },
                data: { isActive: true }
            });
            user.isActive = true;
        }

        // إنشاء tokens
        const accessToken = generateToken({ userId: user.id, role: user.role });
        const refreshToken = generateRefreshToken({ userId: user.id, role: user.role });

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await prisma.refreshToken.create({
            data: { token: refreshToken, userId: user.id, expiresAt }
        });

        return {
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
            }
        };
    }

    /**
     * تصفير كامل لقاعدة البيانات وإعادة إنشاء الحسابات الافتراضية
     * (Nuclear Option)
     */
    async resetDatabase() {
        console.log('⚠️ [Database Reset] Starting full database wipe...');

        // ترتيب الحذف لتجنب أخطاء العلاقات (Foreign Key Constraints)
        await prisma.refreshToken.deleteMany();
        await prisma.rating.deleteMany();
        await prisma.sparePartUsage.deleteMany();
        await prisma.checklist.deleteMany();
        await prisma.maintenanceReport.deleteMany();
        await prisma.comment.deleteMany();
        await prisma.notification.deleteMany();
        await prisma.maintenanceRequest.deleteMany();
        await prisma.maintenanceSchedule.deleteMany();
        await prisma.sparePart.deleteMany();
        await prisma.auditLog.deleteMany();
        await prisma.user.deleteMany();

        console.log('🗑️ [Database Reset] All data wiped. Recreating defaults...');

        // 1. حساب المسؤول
        const adminPassword = await hashPassword('admin123');
        const admin = await prisma.user.create({
            data: {
                username: 'admin',
                email: 'admin@maintenance.com',
                password: adminPassword,
                fullName: 'مسؤول النظام',
                role: UserRole.ADMIN,
                department: 'الإدارة',
                isActive: true,
            },
        });

        // 2. حساب الموظفين الموحد
        const employeePassword = await hashPassword('employee123');
        await prisma.user.create({
            data: {
                username: 'employee',
                email: 'employee@maintenance.com',
                password: employeePassword,
                fullName: 'حساب الموظفين',
                role: UserRole.EMPLOYEE,
                department: 'عام',
                isActive: true,
            },
        });

        // 3. حساب فني افتراضي
        const techPassword = await hashPassword('tech123');
        await prisma.user.create({
            data: {
                username: 'technician1',
                email: 'tech1@maintenance.com',
                password: techPassword,
                fullName: 'فني صيانة افتراضي',
                role: UserRole.TECHNICIAN,
                department: 'قسم الصيانة',
                isActive: true,
            },
        });

        console.log('✨ [Database Reset] System reset completed successfully.');
        return { message: 'تم تصفير النظام وإعادة إنشاء الحسابات الأساسية بنجاح' };
    }
}

export const authService = new AuthService();
