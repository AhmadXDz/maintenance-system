import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

/**
 * Authorization Middleware
 * يستخدم Policy classes للتحقق من الصلاحيات
 */
export const authorize = (
    PolicyClass: any,
    action: string,
    resourceLoader?: (req: AuthRequest) => Promise<any>
) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const policy = new PolicyClass();
            const user = req.user;

            if (!user) {
                return res.status(401).json({ message: 'غير مصرح. يرجى تسجيل الدخول' });
            }

            // إذا كان action يحتاج resource (مثل canUpdate)
            if (resourceLoader) {
                const resource = await resourceLoader(req);

                if (!resource) {
                    return res.status(404).json({ message: 'المورد غير موجود' });
                }

                // التحقق من الصلاحية
                const canPerform = policy[action](user, resource);

                if (!canPerform) {
                    return res.status(403).json({
                        message: 'ليس لديك صلاحية لتنفيذ هذا الإجراء'
                    });
                }

                // حفظ resource في req لاستخدامه في controller (لتجنب query مكرر)
                (req as any).resource = resource;
            } else {
                // Actions بدون resource (مثل canCreate)
                const canPerform = policy[action](user);

                if (!canPerform) {
                    return res.status(403).json({
                        message: 'ليس لديك صلاحية لتنفيذ هذا الإجراء'
                    });
                }
            }

            next();
        } catch (error) {
            console.error('[Authorize Middleware] Error:', error);
            return res.status(500).json({ message: 'خطأ في التحقق من الصلاحيات' });
        }
    };
};
