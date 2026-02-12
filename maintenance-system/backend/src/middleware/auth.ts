import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        role: string;
    };
}

export const auth = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        // DEBUG LOG
        console.log(`[AuthMiddleware] Received token: ${token ? token.substring(0, 20) + '...' : 'NONE'}`);

        if (!token) {
            return res.status(401).json({ message: 'غير مصرح. يرجى تسجيل الدخول' });
        }

        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        // DEBUG LOG
        console.error('[AuthMiddleware] Token verification failed:', error);
        return res.status(401).json({ message: 'رمز غير صالح' });
    }
};

export const roleCheck = (...allowedRoles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: 'غير مصرح' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'ليس لديك صلاحية للوصول' });
        }

        next();
    };
};
