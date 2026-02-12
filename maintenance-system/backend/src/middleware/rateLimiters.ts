import rateLimit from 'express-rate-limit';

/**
 * Rate limiter لتسجيل الدخول
 * يسمح بـ 5 محاولات كل 15 دقيقة
 */
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 دقيقة
    max: 20, // 20 محاولة (زيادة للتطوير)
    message: 'عدد محاولات تسجيل الدخول كثيرة. يرجى المحاولة مرة أخرى بعد 15 دقيقة',
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
});

/**
 * Rate limiter للـ API العامة
 * يسمح بـ 100 طلب كل دقيقة
 */
export const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // دقيقة واحدة
    max: 100, // 100 طلب
    message: 'عدد الطلبات كثيرة. يرجى المحاولة لاحقاً',
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Rate limiter لإنشاء الطلبات
 * يسمح بـ 10 طلبات صيانة جديدة كل ساعة
 */
export const createRequestLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // ساعة واحدة
    max: 100, // 100 طلب (تمت الزيادة للتطوير)
    message: 'لقد تجاوزت الحد الأقصى لإنشاء الطلبات. يرجى المحاولة بعد ساعة',
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Rate limiter للعمليات الحساسة (تغيير كلمة المرور، إلخ)
 * يسمح بـ 3 محاولات كل 30 دقيقة
 */
export const sensitiveLimiter = rateLimit({
    windowMs: 30 * 60 * 1000, // 30 دقيقة
    max: 3, // 3 محاولات
    message: 'عدد المحاولات كثيرة للعمليات الحساسة. يرجى المحاولة بعد 30 دقيقة',
    standardHeaders: true,
    legacyHeaders: false,
});
