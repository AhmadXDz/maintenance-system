import { Router } from 'express';
import {
    createRequest,
    getAllRequests,
    getRequestById,
    updateStatus,
    assignTechnician,
    getAnalytics
} from '../controllers/requestController';
import { auth, roleCheck } from '../middleware/auth';
import { createRequestLimiter } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { createRequestSchema, updateStatusSchema, assignTechnicianSchema } from '../utils/validationSchemas';

const router = Router();

// جميع المسارات تتطلب تسجيل دخول
router.use(auth);

// GET /api/requests/analytics - التحليلات (للمسؤول) - يجب أن يكون قبل /:id
router.get('/analytics', roleCheck('ADMIN'), getAnalytics);

// POST /api/requests - إنشاء طلب جديد (مع validation و rate limiting)
router.post('/', createRequestLimiter, validate(createRequestSchema), createRequest);

// GET /api/requests - الحصول على جميع الطلبات (مع الفلاتر)
router.get('/', getAllRequests);

// GET /api/requests/:id - الحصول على تفاصيل طلب
router.get('/:id', getRequestById);

// PATCH /api/requests/:id/status - تحديث حالة الطلب (مع validation)
router.patch('/:id/status', validate(updateStatusSchema), updateStatus);

// PATCH /api/requests/:id/assign - تعيين فني (للمسؤول مع validation)
router.patch('/:id/assign', validate(assignTechnicianSchema), assignTechnician);

export default router;

