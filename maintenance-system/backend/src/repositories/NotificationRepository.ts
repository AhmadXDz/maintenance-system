import { BaseRepository } from './BaseRepository';
import { NotificationType } from '@prisma/client';

export interface CreateNotificationData {
    userId: string;
    title: string;
    message: string;
    type: NotificationType;
    relatedRequestId?: string;
}

/**
 * Notification Repository
 * مسؤول عن جميع عمليات الإشعارات في قاعدة البيانات
 */
export class NotificationRepository extends BaseRepository {
    /**
     * إنشاء إشعار واحد
     */
    async create(data: CreateNotificationData) {
        return this.prisma.notification.create({
            data
        });
    }

    /**
     * إنشاء إشعارات متعددة
     */
    async createMany(notifications: CreateNotificationData[]) {
        return this.prisma.notification.createMany({
            data: notifications
        });
    }

    /**
     * جلب إشعارات مستخدم
     */
    async findByUserId(userId: string, options: { skip: number; take: number }) {
        return this.prisma.notification.findMany({
            where: { userId },
            skip: options.skip,
            take: options.take,
            orderBy: { createdAt: 'desc' },
            include: {
                relatedRequest: {
                    select: {
                        id: true,
                        title: true,
                        status: true
                    }
                }
            }
        });
    }

    /**
     * عد الإشعارات غير المقروءة
     */
    async countUnread(userId: string) {
        return this.prisma.notification.count({
            where: {
                userId,
                isRead: false
            }
        });
    }

    /**
     * جلب الإشعارات غير المقروءة مع تفاصيل الطلب
     * Optimized query using composite index (userId, isRead)
     */
    async findUnreadByUserId(userId: string, limit: number = 50) {
        return this.prisma.notification.findMany({
            where: {
                userId,
                isRead: false,
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: {
                relatedRequest: {
                    select: {
                        id: true,
                        requestNumber: true,
                        title: true,
                        status: true,
                    }
                }
            }
        });
    }

    /**
     * تحديد إشعار كمقروء
     */
    async markAsRead(id: string) {
        return this.prisma.notification.update({
            where: { id },
            data: { isRead: true }
        });
    }

    /**
     * تحديد جميع إشعارات المستخدم كمقروءة
     */
    async markAllAsRead(userId: string) {
        return this.prisma.notification.updateMany({
            where: {
                userId,
                isRead: false
            },
            data: { isRead: true }
        });
    }

    /**
     * حذف إشعار
     */
    async delete(id: string) {
        return this.prisma.notification.delete({
            where: { id }
        });
    }
}
