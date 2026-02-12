import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Middleware للتحقق من البيانات باستخدام Zod schema
 */
export const validate = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            // التحقق من البيانات
            schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errorMessages = error.issues;
                
                const errors = errorMessages.map((err: any) => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));

                // تجميع الرسائل في نص واحد بالعربية لسهولة العرض
                const detailedMessage = errorMessages.map((err: any) => err.message).join('، ');

                return res.status(400).json({
                    success: false,
                    message: `خطأ في البيانات: ${detailedMessage}`,
                    errors,
                });
            }

            // خطأ غير متوقع
            console.error('Unexpected Validation Error:', error);
            return res.status(500).json({
                success: false,
                message: 'حدث خطأ في التحقق من البيانات',
            });
        }
    };
};

/**
 * Middleware للتحقق من query parameters
 */
export const validateQuery = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse(req.query);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errorMessages = error.issues;
                const errors = errorMessages.map((err: any) => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));

                const detailedMessage = errorMessages.map((err: any) => err.message).join('، ');

                return res.status(400).json({
                    success: false,
                    message: `خطأ في المعاملات: ${detailedMessage}`,
                    errors,
                });
            }

            return res.status(500).json({
                success: false,
                message: 'حدث خطأ في التحقق من البيانات',
            });
        }
    };
};

/**
 * Middleware للتحقق من params
 */
export const validateParams = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse(req.params);
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = error.issues.map((err: any) => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));

                return res.status(400).json({
                    success: false,
                    message: 'خطأ في معاملات المسار',
                    errors,
                });
            }

            return res.status(500).json({
                success: false,
                message: 'حدث خطأ في التحقق من البيانات',
            });
        }
    };
};
