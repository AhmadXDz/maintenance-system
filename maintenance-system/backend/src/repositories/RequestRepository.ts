import { BaseRepository } from './BaseRepository';
import { RequestStatus, RequestPriority, RequestCategory, RequestImpact, Prisma } from '@prisma/client';

export interface CreateRequestData {
    requestNumber: string;
    title: string;
    description: string;
    category: RequestCategory;
    priority: RequestPriority;
    location: string;
    floor?: string;
    roomNumber?: string;
    department?: string;
    impact?: RequestImpact;
    contactPhone?: string;
    requesterId: string;
    status: RequestStatus;
}

export interface UpdateRequestData {
    status?: RequestStatus;
    assignedTechnicianId?: string;
    startedAt?: Date;
    completedAt?: Date;
    estimatedCompletion?: Date;
}

/**
 * Request Repository
 * مسؤول عن جميع عمليات قاعدة البيانات للطلبات
 */
export class RequestRepository extends BaseRepository {
    /**
     * إنشاء طلب صيانة جديد
     */
    async create(data: CreateRequestData) {
        return this.prisma.maintenanceRequest.create({
            data,
            include: {
                requester: {
                    select: { id: true, fullName: true, department: true }
                }
            }
        });
    }

    /**
     * البحث عن طلب بالـ ID
     */
    async findById(id: string) {
        return this.prisma.maintenanceRequest.findUnique({
            where: { id },
            include: {
                requester: {
                    select: { id: true, fullName: true, department: true, email: true, phone: true }
                },
                assignedTechnician: {
                    select: { id: true, fullName: true, phone: true }
                },
                reports: true,
                comments: {
                    include: {
                        user: { select: { fullName: true, role: true } }
                    },
                    orderBy: { createdAt: 'asc' }
                },
                spareParts: {
                    include: { part: true }
                }
            }
        });
    }

    /**
     * البحث عن طلبات بشروط محددة مع دعم Pagination
     */
    async findMany(
        where: Prisma.MaintenanceRequestWhereInput,
        options: { skip: number; take: number }
    ) {
        return this.prisma.maintenanceRequest.findMany({
            where,
            skip: options.skip,
            take: options.take,
            orderBy: { createdAt: 'desc' },
            include: {
                requester: {
                    select: { fullName: true, department: true }
                },
                assignedTechnician: {
                    select: { fullName: true }
                }
            }
        });
    }

    /**
     * عد الطلبات بشروط محددة
     */
    async count(where: Prisma.MaintenanceRequestWhereInput) {
        return this.prisma.maintenanceRequest.count({ where });
    }

    /**
     * تحديث طلب
     */
    async update(id: string, data: UpdateRequestData) {
        return this.prisma.maintenanceRequest.update({
            where: { id },
            data
        });
    }

    /**
     * حذف طلب
     */
    async delete(id: string) {
        return this.prisma.maintenanceRequest.delete({
            where: { id }
        });
    }

    /**
     * إحصائيات الطلبات حسب الحالة
     */
    async getStatusCounts() {
        return this.prisma.maintenanceRequest.groupBy({
            by: ['status'],
            _count: { status: true }
        });
    }

    /**
     * الطلبات الحديثة بتاريخ محدد
     */
    async findRecentRequests(fromDate: Date) {
        return this.prisma.maintenanceRequest.findMany({
            where: { createdAt: { gte: fromDate } },
            select: { createdAt: true, id: true }
        });
    }

    /**
     * الطلبات المكتملة مع قطع الغيار
     */
    async findCompletedWithParts(fromDate: Date) {
        return this.prisma.maintenanceRequest.findMany({
            where: {
                createdAt: { gte: fromDate },
                status: 'COMPLETED'
            },
            select: {
                id: true,
                createdAt: true,
                spareParts: {
                    include: { part: true }
                }
            }
        });
    }
}
