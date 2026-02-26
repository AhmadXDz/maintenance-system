import { notificationRepository, CreateNotificationData } from '../repositories';
import { io } from '../app';
import { NotificationType } from '@prisma/client';

/**
 * Notification Service
 * مسؤول عن منطق الإشعارات
 */
export class NotificationService {
    /**
     * إنشاء إشعار وإرساله عبر Socket.IO
     */
    async createAndEmit(data: CreateNotificationData) {
        const notification = await notificationRepository.create(data);

        // إرسال الإشعار عبر Socket.IO
        io.to(`user_${data.userId}`).emit('notification', {
            id: notification.id,
            title: data.title,
            message: data.message,
            type: data.type,
            relatedRequestId: data.relatedRequestId,
            createdAt: notification.createdAt
        });

        return notification;
    }

    /**
     * إنشاء إشعارات متعددة وإرسالها
     */
    async createManyAndEmit(notifications: CreateNotificationData[]) {
        await notificationRepository.createMany(notifications);

        // إرسال كل إشعار عبر Socket.IO
        notifications.forEach(notif => {
            io.to(`user_${notif.userId}`).emit('notification', {
                title: notif.title,
                message: notif.message,
                type: notif.type,
                relatedRequestId: notif.relatedRequestId,
                createdAt: new Date().toISOString()
            });
        });
    }

    /**
     * إشعار جميع المدراء بطلب جديد
     */
    async notifyAdminsOfNewRequest(requestId: string, requestTitle: string, adminIds: string[]) {
        const notifications: CreateNotificationData[] = adminIds.map(adminId => ({
            userId: adminId,
            title: 'طلب صيانة جديد',
            message: `تم إنشاء طلب صيانة جديد: ${requestTitle}`,
            type: 'INFO' as NotificationType,
            relatedRequestId: requestId
        }));

        await this.createManyAndEmit(notifications);
    }

    /**
     * إشعار صاحب الطلب بتغيير الحالة
     */
    async notifyRequesterOfStatusChange(
        requesterId: string,
        requestId: string,
        requestTitle: string,
        newStatus: string
    ) {
        const statusLabels: Record<string, string> = {
            NEW: 'جديد',
            UNDER_REVIEW: 'قيد المراجعة',
            APPROVED: 'معتمد',
            IN_PROGRESS: 'قيد التنفيذ',
            ON_HOLD: 'معلق',
            COMPLETED: 'مكتمل',
            CANCELLED: 'ملغي'
        };

        const translatedStatus = statusLabels[newStatus] || newStatus;

        await this.createAndEmit({
            userId: requesterId,
            title: 'تحديث حالة الطلب',
            message: `تم تغيير حالة طلبك "${requestTitle}" إلى ${translatedStatus}`,
            type: 'INFO',
            relatedRequestId: requestId
        });
    }

    /**
     * إشعار الفني بتعيين جديد
     */
    async notifyTechnicianOfAssignment(
        technicianId: string,
        requestId: string,
        requestTitle: string
    ) {
        await this.createAndEmit({
            userId: technicianId,
            title: 'تم تعيين مهمة جديدة',
            message: `تم تعيين طلب صيانة جديد لك: ${requestTitle}`,
            type: 'WARNING',
            relatedRequestId: requestId
        });
    }

    /**
     * جلب إشعارات المستخدم
     */
    async getUserNotifications(userId: string, page: number = 1, limit: number = 20) {
        const skip = (page - 1) * limit;
        const notifications = await notificationRepository.findByUserId(userId, { skip, take: limit });
        const unreadCount = await notificationRepository.countUnread(userId);

        return {
            notifications,
            unreadCount
        };
    }

    /**
     * تحديد إشعار كمقروء
     */
    async markAsRead(id: string) {
        return notificationRepository.markAsRead(id);
    }

    /**
     * تحديد جميع الإشعارات كمقروءة
     */
    async markAllAsRead(userId: string) {
        return notificationRepository.markAllAsRead(userId);
    }
}

export const notificationService = new NotificationService();
