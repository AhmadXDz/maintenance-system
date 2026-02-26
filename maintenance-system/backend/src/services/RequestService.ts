import { RequestStatus, RequestPriority, RequestCategory, RequestImpact, Prisma } from '@prisma/client';
import { requestRepository, userRepository, CreateRequestData } from '../repositories';
import { notificationService } from './NotificationService';
import { auditService } from './AuditService';
import { io } from '../app';
import prisma from '../config/database';
import { BadRequestError, NotFoundError } from '../utils/customErrors';

/**
 * Request Service
 * مسؤول عن منطق الأعمال للطلبات
 */
export class RequestService {
    /**
     * توليد رقم طلب فريد
     */
    private generateRequestNumber(): string {
        const date = new Date();
        const dateString = date.toISOString().split('T')[0].replace(/-/g, '');
        const random = Math.floor(1000 + Math.random() * 9000);
        return `REQ-${dateString}-${random}`;
    }

    /**
     * إنشاء طلب صيانة جديد مع Transaction
     * يضمن أن الطلب والإشعارات يتم إنشاؤها معاً أو لا شيء
     */
    async createRequest(
        data: {
            title: string;
            description: string;
            category: RequestCategory;
            priority?: RequestPriority;
            location: string;
            floor?: string;
            roomNumber?: string;
            department?: string;
            impact?: RequestImpact;
            contactPhone?: string;
        },
        userId: string
    ) {
        // التحقق من البيانات الأساسية
        if (!data.title || !data.description || !data.category || !data.location) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        // استخدام Transaction لضمان Atomicity
        const result = await prisma.$transaction(async (tx) => {
            // إنشاء الطلب
            const requestNumber = this.generateRequestNumber();
            const request = await tx.maintenanceRequest.create({
                data: {
                    requestNumber,
                    title: data.title,
                    description: data.description,
                    category: data.category,
                    priority: data.priority || RequestPriority.MEDIUM,
                    location: data.location,
                    floor: data.floor,
                    roomNumber: data.roomNumber,
                    department: data.department,
                    impact: data.impact,
                    contactPhone: data.contactPhone,
                    requesterId: userId,
                    status: RequestStatus.NEW
                },
                include: {
                    requester: {
                        select: { id: true, fullName: true, department: true }
                    }
                }
            });

            // جلب جميع المدراء
            const admins = await tx.user.findMany({
                where: { role: 'ADMIN' },
                select: { id: true }
            });

            // إنشاء الإشعارات للمدراء
            if (admins.length > 0) {
                await tx.notification.createMany({
                    data: admins.map(admin => ({
                        userId: admin.id,
                        title: 'طلب صيانة جديد',
                        message: `تم إنشاء طلب صيانة جديد: ${request.title}`,
                        type: 'INFO',
                        relatedRequestId: request.id
                    }))
                });
            }

            return { request, adminIds: admins.map(a => a.id) };
        });

        // إرسال الإشعارات عبر Socket.IO (خارج Transaction)
        result.adminIds.forEach(adminId => {
            io.to(`user_${adminId}`).emit('notification', {
                id: result.request.id,
                title: 'طلب صيانة جديد',
                message: `تم إنشاء طلب صيانة جديد: ${result.request.title}`,
                type: 'INFO',
                relatedRequestId: result.request.id,
                createdAt: new Date().toISOString()
            });
        });

        io.emit('new_request', result.request);

        // Audit log
        await auditService.log({
            userId,
            action: 'CREATE_REQUEST',
            entityType: 'MaintenanceRequest',
            entityId: result.request.id,
            newValue: {
                requestNumber: result.request.requestNumber,
                title: result.request.title,
                category: result.request.category,
                priority: result.request.priority
            }
        });

        return result.request;
    }

    /**
     * جلب جميع الطلبات بالفلاتر والصلاحيات
     */
    async getAllRequests(
        filters: {
            status?: RequestStatus;
            priority?: RequestPriority;
            category?: RequestCategory;
            page?: number;
            limit?: number;
        },
        userRole: string,
        userId: string
    ) {
        const page = Number(filters.page) || 1;
        const limit = Number(filters.limit) || 10;
        const skip = (page - 1) * limit;

        const where: Prisma.MaintenanceRequestWhereInput = {};

        // تطبيق الفلاتر
        if (filters.status) where.status = filters.status;
        if (filters.priority) where.priority = filters.priority;
        if (filters.category) where.category = filters.category;

        // تطبيق صلاحيات الوصول
        if (userRole === 'EMPLOYEE') {
            where.requesterId = userId;
        } else if (userRole === 'TECHNICIAN') {
            where.OR = [
                { assignedTechnicianId: userId },
                { AND: [{ assignedTechnicianId: null }, { status: 'NEW' }] }
            ];
        }

        const [requests, total] = await Promise.all([
            requestRepository.findMany(where, { skip, take: limit }),
            requestRepository.count(where)
        ]);

        return {
            requests,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }

    /**
     * جلب تفاصيل طلب محدد
     */
    async getRequestById(id: string) {
        const request = await requestRepository.findById(id);

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        return request;
    }

    /**
     * تحديث حالة الطلب مع Transaction
     */
    async updateStatus(
        requestId: string,
        newStatus: RequestStatus,
        notes?: string,
        userId?: string
    ) {
        const request = await requestRepository.findById(requestId);

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        // استخدام Transaction
        const updatedRequest = await prisma.$transaction(async (tx) => {
            // تحديث الطلب
            const updated = await tx.maintenanceRequest.update({
                where: { id: requestId },
                data: {
                    status: newStatus,
                    completedAt: newStatus === RequestStatus.COMPLETED ? new Date() : request.completedAt,
                    startedAt:
                        newStatus === RequestStatus.IN_PROGRESS && !request.startedAt
                            ? new Date()
                            : request.startedAt
                }
            });

            // إضافة ملاحظة إذا وجدت
            if (notes && userId) {
                await tx.comment.create({
                    data: {
                        requestId,
                        userId,
                        comment: notes
                    }
                });
            }


            // إنشاء إشعار لصاحب الطلب
            if (request.requesterId) {
                await tx.notification.create({
                    data: {
                        userId: request.requesterId,
                        title: 'تحديث حالة الطلب',
                        message: `تم تغيير حالة طلبك "${request.title}" إلى ${this.getStatusLabel(newStatus)}`,
                        type: 'INFO',
                        relatedRequestId: requestId
                    }
                });
            }

            return updated;
        });

        // إرسال التحديثات عبر Socket.IO
        io.emit('request_status_updated', updatedRequest);

        if (request.requesterId) {
            io.to(`user_${request.requesterId}`).emit('notification', {
                title: 'تحديث حالة الطلب',
                message: `تم تغيير حالة طلبك "${request.title}" إلى ${this.getStatusLabel(newStatus)}`,
                relatedRequestId: requestId,
                createdAt: new Date().toISOString()
            });
        }

        // Audit log
        await auditService.log({
            userId,
            action: 'UPDATE_REQUEST_STATUS',
            entityType: 'MaintenanceRequest',
            entityId: requestId,
            oldValue: { status: request.status },
            newValue: { status: newStatus }
        });

        return updatedRequest;
    }

    /**
     * تعيين فني للطلب مع Transaction
     */
    async assignTechnician(requestId: string, technicianId: string) {
        const request = await requestRepository.findById(requestId);

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        // استخدام Transaction
        const updatedRequest = await prisma.$transaction(async (tx) => {
            const updated = await tx.maintenanceRequest.update({
                where: { id: requestId },
                data: {
                    assignedTechnicianId: technicianId,
                    status: RequestStatus.APPROVED
                }
            });

            // إنشاء إشعار للفني
            await tx.notification.create({
                data: {
                    userId: technicianId,
                    title: 'تم تعيين مهمة جديدة',
                    message: `تم تعيين طلب صيانة جديد لك: ${request.title}`,
                    type: 'WARNING',
                    relatedRequestId: requestId
                }
            });

            return updated;
        });

        // Socket.IO events
        io.to(`user_${technicianId}`).emit('new_assignment', updatedRequest);
        io.emit('request_assigned', updatedRequest);

        io.to(`user_${technicianId}`).emit('notification', {
            title: 'تم تعيين مهمة جديدة',
            message: `تم تعيين طلب صيانة جديد لك: ${request.title}`,
            relatedRequestId: requestId,
            createdAt: new Date().toISOString()
        });

        return updatedRequest;
    }

    /**
     * جلب التحليلات والإحصائيات
     */
    async getAnalytics() {
        // إحصائيات الحالات
        const statusCounts = await requestRepository.getStatusCounts();
        const byStatus = statusCounts.map(s => ({
            status: this.getStatusLabel(s.status),
            value: s._count.status
        }));

        // النمو الشهري
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const recentRequests = await requestRepository.findRecentRequests(sixMonthsAgo);
        const monthlyTrends = this.calculateMonthlyTrends(recentRequests);

        // التكاليف الشهرية
        const requestsWithParts = await requestRepository.findCompletedWithParts(sixMonthsAgo);
        const monthlyCosts = this.calculateMonthlyCosts(requestsWithParts);

        // أداء الفنيين
        const technicians = await userRepository.findTechniciansWithStats();
        const technicianPerformance = technicians.map(tech => ({
            name: tech.fullName,
            completedTasks: tech.assignedRequests.length,
            averageRating:
                tech.ratingsReceived.length > 0
                    ? (
                          tech.ratingsReceived.reduce((acc, r) => acc + r.score, 0) /
                          tech.ratingsReceived.length
                      ).toFixed(1)
                    : '0'
        }));

        return {
            byStatus,
            monthlyTrends,
            technicianPerformance,
            monthlyCosts
        };
    }

    /**
     * Helper: ترجمة الحالة
     */
    private getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            NEW: 'جديد',
            UNDER_REVIEW: 'قيد المراجعة',
            APPROVED: 'معتمد',
            IN_PROGRESS: 'قيد التنفيذ',
            ON_HOLD: 'معلق',
            COMPLETED: 'مكتمل',
            CANCELLED: 'ملغي'
        };
        return labels[status] || status;
    }

    /**
     * Helper: حساب النمو الشهري
     */
    private calculateMonthlyTrends(requests: any[]) {
        const monthNames = [
            'يناير',
            'فبراير',
            'مارس',
            'أبريل',
            'مايو',
            'يونيو',
            'يوليو',
            'أغسطس',
            'سبتمبر',
            'أكتوبر',
            'نوفمبر',
            'ديسمبر'
        ];
        const monthlyMap = new Map<string, number>();

        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            monthlyMap.set(key, 0);
        }

        requests.forEach(r => {
            const key = `${r.createdAt.getFullYear()}-${r.createdAt.getMonth()}`;
            if (monthlyMap.has(key)) {
                monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
            }
        });

        return Array.from(monthlyMap.entries()).map(([key, count]) => {
            const [year, month] = key.split('-');
            return { month: monthNames[parseInt(month)], count };
        });
    }

    /**
     * Helper: حساب التكاليف الشهرية
     */
    private calculateMonthlyCosts(requests: any[]) {
        const monthNames = [
            'يناير',
            'فبراير',
            'مارس',
            'أبريل',
            'مايو',
            'يونيو',
            'يوليو',
            'أغسطس',
            'سبتمبر',
            'أكتوبر',
            'نوفمبر',
            'ديسمبر'
        ];
        const costMap = new Map<string, number>();

        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            costMap.set(key, 0);
        }

        requests.forEach(r => {
            const key = `${r.createdAt.getFullYear()}-${r.createdAt.getMonth()}`;
            if (costMap.has(key)) {
                const requestCost = r.spareParts.reduce(
                    (acc: number, usage: any) =>
                        acc + usage.quantity * (usage.part?.cost ? Number(usage.part.cost) : 0),
                    0
                );
                costMap.set(key, (costMap.get(key) || 0) + requestCost);
            }
        });

        return Array.from(costMap.entries()).map(([key, cost]) => {
            const [year, month] = key.split('-');
            return { month: monthNames[parseInt(month)], cost };
        });
    }
}

export const requestService = new RequestService();
