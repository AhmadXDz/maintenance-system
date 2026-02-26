import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { requestService } from '../services';

// إنشاء طلب جديد
export const createRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const request = await requestService.createRequest(req.body, req.user!.userId);

        res.status(201).json({
            success: true,
            message: 'تم إنشاء طلب الصيانة بنجاح',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// الحصول على جميع الطلبات (مع الفلترة)
export const getAllRequests = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const result = await requestService.getAllRequests(
            req.query,
            req.user!.role,
            req.user!.userId
        );

        res.json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

// الحصول على تفاصيل طلب محدد
export const getRequestById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const request = await requestService.getRequestById(req.params.id as string);
        res.json({ success: true, data: request });
    } catch (error) {
        next(error);
    }
};

// تحديث حالة الطلب
export const updateStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { status, notes } = req.body;
        const request = await requestService.updateStatus(
            req.params.id as string,
            status,
            notes,
            req.user!.userId
        );
        
        res.status(200).json({
            success: true,
            message: 'تم تحديث حالة الطلب بنجاح',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// تعيين فني لطلب
export const assignTechnician = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { technicianId } = req.body;
        const request = await requestService.assignTechnician(req.params.id as string, technicianId);
        
        res.status(200).json({
            success: true,
            message: 'تم تعيين الفني بنجاح',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// الحصول على التحليلات والإحصائيات
export const getAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const analytics = await requestService.getAnalytics();
        res.status(200).json({ success: true, data: analytics });
    } catch (error) {
        next(error);
    }
};
