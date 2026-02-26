import { Router } from 'express';
import { auth } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { UserPolicy } from '../policies/UserPolicy';
import {
    getAuditLogs,
    getUserAuditLogs,
    getEntityAuditLogs
} from '../controllers/auditController';

const router = Router();

/**
 * Audit Routes
 * جميع الـ routes تتطلب صلاحيات Admin
 */

// GET /api/audit - Get all audit logs with filters
router.get(
    '/',
    auth,
    authorize(UserPolicy, 'canViewAll'), // Admin only
    getAuditLogs
);

// GET /api/audit/user/:userId - Get audit logs for specific user
router.get(
    '/user/:userId',
    auth,
    authorize(UserPolicy, 'canViewAll'), // Admin only
    getUserAuditLogs
);

// GET /api/audit/entity/:entityType/:entityId - Get audit logs for specific entity
router.get(
    '/entity/:entityType/:entityId',
    auth,
    authorize(UserPolicy, 'canViewAll'), // Admin only
    getEntityAuditLogs
);

export default router;
