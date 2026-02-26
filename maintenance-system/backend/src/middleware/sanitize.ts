import { Request, Response, NextFunction } from 'express';

/**
 * Input Sanitization Middleware
 * يُنظِّف المدخلات النصية من HTML/Script tags لمنع XSS
 */

/**
 * ينظف نص من HTML tags وcharacters الخطرة
 */
function sanitizeString(value: string): string {
    return value
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/&(?!lt;|gt;|amp;|quot;|#\d+;)/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;')
        .trim();
}

/**
 * ينظف الكائنات بشكل متكرر (recursive)
 */
function sanitizeObject(obj: any): any {
    if (typeof obj === 'string') {
        return sanitizeString(obj);
    }
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
    }
    if (obj !== null && typeof obj === 'object') {
        const sanitized: Record<string, any> = {};
        for (const key of Object.keys(obj)) {
            sanitized[key] = sanitizeObject(obj[key]);
        }
        return sanitized;
    }
    return obj;
}

/**
 * Middleware يُطبَّق على body, query, params
 * IMPORTANT: يجب تطبيقه بعد express.json() وقبل الـ routes
 */
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
        req.body = sanitizeObject(req.body);
    }
    if (req.query && typeof req.query === 'object') {
        req.query = sanitizeObject(req.query) as any;
    }
    next();
};

/**
 * Middleware للتحقق من Content-Type على POST/PUT/PATCH requests
 */
export const requireJsonContentType = (req: Request, res: Response, next: NextFunction): void => {
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const contentType = req.headers['content-type'];
        if (!contentType || !contentType.includes('application/json')) {
            res.status(415).json({
                success: false,
                message: 'Content-Type يجب أن يكون application/json'
            });
            return;
        }
    }
    next();
};
