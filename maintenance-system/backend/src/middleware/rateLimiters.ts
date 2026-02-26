import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const isProd = process.env.NODE_ENV === 'production';

/**
 * Rate limiter لتسجيل الدخول
 * 5 محاولات/15دقيقة في الإنتاج - 20 في التطوير
 */
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isProd ? 5 : 20,
    message: {
        success: false,
        message: 'عدد محاولات تسجيل الدخول كثيرة. يرجى المحاولة مرة أخرى بعد 15 دقيقة'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => {
        const forwarded = req.headers['x-forwarded-for'];
        const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null)
            || req.ip
            || 'unknown';
        return ipKeyGenerator(ip);
    },
});

/**
 * Rate limiter للـ API العامة
 * 200 طلب/دقيقة في التطوير - 100 في الإنتاج
 */
export const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: isProd ? 100 : 200,
    message: {
        success: false,
        message: 'عدد الطلبات كثيرة. يرجى المحاولة لاحقاً'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.ip || 'unknown'),
});

/**
 * Rate limiter لإنشاء الطلبات
 * 20 طلب/ساعة في الإنتاج - 100 في التطوير
 */
export const createRequestLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: isProd ? 20 : 100,
    message: {
        success: false,
        message: 'لقد تجاوزت الحد الأقصى لإنشاء الطلبات. يرجى المحاولة بعد ساعة'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Rate limiter للعمليات الحساسة (تغيير كلمة المرور، إلخ)
 * 3 محاولات كل 30 دقيقة
 */
export const sensitiveLimiter = rateLimit({
    windowMs: 30 * 60 * 1000,
    max: 3,
    message: {
        success: false,
        message: 'عدد المحاولات كثيرة للعمليات الحساسة. يرجى المحاولة بعد 30 دقيقة'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.ip || 'unknown'),
});
