import { z } from 'zod';

/**
 * Schema للتحقق من تسجيل الدخول
 */
export const loginSchema = z.object({
    username: z.string().trim().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل'),
    password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

/**
 * Schema للتحقق من إنشاء مستخدم جديد
 */
export const createUserSchema = z.object({
    username: z.string().trim()
        .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
        .max(50)
        .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام وشرطة سفلية فقط'),
    email: z.string().trim().email('البريد الإلكتروني غير صالح').optional().or(z.literal('')),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
        .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
        .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
        .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل')
        .regex(/[@$!%*?&]/, 'يجب أن تحتوي على رمز خاص واحد على الأقل'),
    fullName: z.string().trim().min(3).max(100),
    role: z.enum(['ADMIN', 'TECHNICIAN', 'EMPLOYEE']),
    department: z.string().trim().optional(),
    phone: z.string().trim().optional(),
});

/**
 * Schema للتحقق من تسجيل حساب فني جديد (تسجيل ذاتي)
 */
export const registerSchema = z.object({
    username: z.string().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل').max(50),
    fullName: z.string().min(3, 'الاسم الكامل يجب أن يكون 3 أحرف على الأقل').max(100),
    password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
    phone: z.string().optional(),
});
export const createRequestSchema = z.object({
    title: z.string().min(5, 'العنوان يجب أن يكون 5 أحرف على الأقل').max(200),
    description: z.string().min(10, 'الوصف يجب أن يكون 10 أحرف على الأقل'),
    category: z.enum(['ELECTRICAL', 'PLUMBING', 'HVAC', 'FURNITURE', 'EQUIPMENT', 'OTHER']),
    priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
    location: z.string().min(1, 'الموقع مطلوب'),
    floor: z.string().optional(),
    roomNumber: z.string().optional(),
    department: z.string().optional(),
    impact: z.enum(['CRITICAL', 'MAJOR', 'MINOR', 'NONE']).default('MINOR'),
    contactPhone: z.string().optional(),
});

/**
 * Schema للتحقق من تحديث حالة الطلب
 */
export const updateStatusSchema = z.object({
    status: z.enum(['NEW', 'UNDER_REVIEW', 'APPROVED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
    estimatedCompletion: z.string().datetime().optional(),
});

/**
 * Schema للتحقق من تعيين فني
 */
export const assignTechnicianSchema = z.object({
    technicianId: z.string().uuid('معرف الفني غير صالح'),
});

/**
 * Schema للتحقق من إضافة تعليق
 */
export const addCommentSchema = z.object({
    comment: z.string().min(1, 'التعليق لا يمكن أن يكون فارغاً').max(1000),
});

/**
 * Schema للتحقق من إنشاء تقرير صيانة
 */
export const createReportSchema = z.object({
    workDescription: z.string().min(10, 'وصف العمل يجب أن يكون 10 أحرف على الأقل'),
    materialsUsed: z.string().optional(),
    cost: z.coerce.number().nonnegative('التكلفة يجب أن تكون رقم موجب').optional(),
    timeSpent: z.coerce.number().positive('الوقت المستغرق يجب أن يكون رقم موجب').optional(),
    isCompleted: z.boolean().default(false),
    failureReason: z.string().optional(),
    notes: z.string().optional(),
});

/**
 * Schema للتحقق من إضافة قطعة غيار
 */
export const addSparePartSchema = z.object({
    name: z.string().min(2, 'اسم القطعة يجب أن يكون حرفين على الأقل'),
    description: z.string().optional(),
    unit: z.string().default('pcs'),
    stock: z.coerce.number().int().nonnegative('المخزون يجب أن يكون رقم صحيح موجب').default(0),
    minStock: z.coerce.number().int().nonnegative().default(5),
    cost: z.coerce.number().nonnegative().optional(),
});

/**
 * Schema للتحقق من استخدام قطعة غيار
 */
export const useSparePartSchema = z.object({
    partId: z.string().uuid('معرف القطعة غير صالح'),
    quantity: z.coerce.number().int().positive('الكمية يجب أن تكون رقم صحيح موجب'),
});

/**
 * Schema للتحقق من إنشاء تقييم
 */
export const createRatingSchema = z.object({
    score: z.number().int().min(1, 'التقييم يجب أن يكون بين 1 و 5').max(5, 'التقييم يجب أن يكون بين 1 و 5'),
    comment: z.string().max(500).optional(),
});

/**
 * Schema للتحقق من إنشاء جدول صيانة وقائية
 */
export const createScheduleSchema = z.object({
    title: z.string().min(2, 'العنوان يجب أن يكون حرفين على الأقل').max(200),
    description: z.string().optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']),
    startDate: z.string().min(1, 'تاريخ البدء مطلوب'),
    priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
    category: z.enum(['ELECTRICAL', 'PLUMBING', 'HVAC', 'FURNITURE', 'EQUIPMENT', 'OTHER']).default('OTHER'),
    location: z.string().min(1),
    department: z.string().optional(),
});

/**
 * Schema للتحقق من تغيير كلمة المرور
 */
export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة'),
    newPassword: z.string().min(6, 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل')
        .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
        .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
        .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل'),
});
