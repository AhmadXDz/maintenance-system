import { BasePolicy } from './BasePolicy';
import { RequestStatus } from '@prisma/client';

/**
 * Request Policy
 * يحدد من يستطيع القيام بأي عمليات على طلبات الصيانة
 */
export class RequestPolicy extends BasePolicy {
    /**
     * هل يستطيع إنشاء طلب جديد؟
     * الجميع يستطيع إنشاء طلبات
     */
    canCreate(user: any): boolean {
        return true; // جميع المستخدمين يمكنهم إنشاء طلبات
    }

    /**
     * هل يستطيع عرض جميع الطلبات؟
     */
    canViewAll(user: any): boolean {
        // Admin و Technician يستطيعون رؤية جميع الطلبات
        return this.isAdmin(user) || this.isTechnician(user);
    }

    /**
     * هل يستطيع عرض طلب محدد؟
     */
    canView(user: any, request: any): boolean {
        // Admin: يرى كل الطلبات
        if (this.isAdmin(user)) return true;

        // Technician: يرى طلباته المعينة له أو الطلبات الجديدة غير المعينة
        if (this.isTechnician(user)) {
            return (
                request.assignedTechnicianId === user.userId ||
                (request.status === RequestStatus.NEW && !request.assignedTechnicianId)
            );
        }

        // Employee: يرى طلباته فقط
        if (this.isEmployee(user)) {
            return request.requesterId === user.userId;
        }

        return false;
    }

    /**
     * هل يستطيع تحديث حالة الطلب؟
     */
    canUpdateStatus(user: any, request: any): boolean {
        // Admin: يستطيع تحديث أي طلب
        if (this.isAdmin(user)) return true;

        // Technician: يستطيع تحديث طلباته المعينة له فقط
        if (this.isTechnician(user)) {
            return request.assignedTechnicianId === user.userId;
        }

        return false;
    }

    /**
     * هل يستطيع تعيين فني للطلب؟
     */
    canAssign(user: any, request: any): boolean {
        // Admin فقط يستطيع تعيين فنيين لأي طلب
        if (this.isAdmin(user)) return true;

        // الفني يستطيع قبول الطلب إذا كان جديداً وغير معين لفني آخر
        if (this.isTechnician(user)) {
            return (
                request &&
                request.status === RequestStatus.NEW &&
                !request.assignedTechnicianId
            );
        }

        return false;
    }

    /**
     * هل يستطيع حذف الطلب؟
     */
    canDelete(user: any): boolean {
        // Admin فقط يستطيع حذف طلبات
        return this.isAdmin(user);
    }

    /**
     * هل يستطيع عرض التحليلات؟
     */
    canViewAnalytics(user: any): boolean {
        // Admin فقط يستطيع عرض التحليلات
        return this.isAdmin(user);
    }
}
