import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { auditService } from '../services/AuditService';

/**
 * Audit Controller
 * مسؤول عن endpoints الخاصة بعرض Audit Logs (للمسؤول فقط)
 */

/**
 * GET /api/audit
 * جلب Audit Logs مع الفلاتر والـ pagination
 */
export const getAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            userId,
            entityType,
            entityId,
            fromDate,
            toDate,
            page,
            limit
        } = req.query;

        const result = await auditService.getAuditLogs({
            userId: userId as string,
            entityType: entityType as string,
            entityId: entityId as string,
            fromDate: fromDate ? new Date(fromDate as string) : undefined,
            toDate: toDate ? new Date(toDate as string) : undefined,
            page: page ? Number(page) : 1,
            limit: limit ? Number(limit) : 50
        });

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/audit/user/:userId
 * جلب جميع الـ audit logs لمستخدم معين
 */
export const getUserAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { userId } = req.params;
        const { page, limit } = req.query;

        const result = await auditService.getAuditLogs({
            userId: userId as string,
            page: page ? Number(page) : 1,
            limit: limit ? Number(limit) : 50
        });

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/audit/entity/:entityType/:entityId
 * جلب جميع الـ audit logs لـ entity معين
 */
export const getEntityAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { entityType, entityId } = req.params;
        const { page, limit } = req.query;

        const result = await auditService.getAuditLogs({
            entityType: entityType as string,
            entityId: entityId as string,
            page: page ? Number(page) : 1,
            limit: limit ? Number(limit) : 50
        });

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
