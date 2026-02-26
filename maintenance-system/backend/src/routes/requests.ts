import { Router } from 'express';
import {
    createRequest,
    getAllRequests,
    getRequestById,
    updateStatus,
    assignTechnician,
    getAnalytics
} from '../controllers/requestController';
import { auth } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { RequestPolicy } from '../policies';
import { createRequestLimiter } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { createRequestSchema, updateStatusSchema, assignTechnicianSchema } from '../utils/validationSchemas';
import { requestRepository } from '../repositories';

const router = Router();

// جميع المسارات تتطلب تسجيل دخول
router.use(auth);

// Resource loader helper
const loadRequest = async (req: any) => {
    return await requestRepository.findById(req.params.id);
};

// GET /api/requests/analytics - التحليلات (للمسؤول) - يجب أن يكون قبل /:id
router.get('/analytics', authorize(RequestPolicy, 'canViewAnalytics'), getAnalytics);

// POST /api/requests - إنشاء طلب جديد (مع validation و rate limiting)
router.post(
    '/',
    createRequestLimiter,
    validate(createRequestSchema),
    authorize(RequestPolicy, 'canCreate'),
    createRequest
);

// GET /api/requests - الحصول على جميع الطلبات (مع الفلاتر)
router.get('/', getAllRequests);

// GET /api/requests/:id - الحصول على تفاصيل طلب
router.get('/:id', authorize(RequestPolicy, 'canView', loadRequest), getRequestById);

// PATCH /api/requests/:id/status - تحديث حالة الطلب (مع validation)
router.patch(
    '/:id/status',
    validate(updateStatusSchema),
    authorize(RequestPolicy, 'canUpdateStatus', loadRequest),
    updateStatus
);

// PATCH /api/requests/:id/assign - تعيين فني (للمسؤول مع validation)
router.patch(
    '/:id/assign',
    validate(assignTechnicianSchema),
    authorize(RequestPolicy, 'canAssign', loadRequest),
    assignTechnician
);

export default router;

