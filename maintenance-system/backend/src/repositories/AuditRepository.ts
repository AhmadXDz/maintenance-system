import { BaseRepository } from './BaseRepository';
import { Prisma } from '@prisma/client';

export interface CreateAuditLogData {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
}

/**
 * Audit Repository
 * مسؤول عن جميع عمليات قاعدة البيانات للـ Audit Logs
 */
export class AuditRepository extends BaseRepository {
    /**
     * إنشاء audit log entry
     */
    async create(data: CreateAuditLogData) {
        return this.prisma.auditLog.create({
            data: {
                userId: data.userId,
                action: data.action,
                entityType: data.entityType,
                entityId: data.entityId,
                oldValue: data.oldValue,
                newValue: data.newValue,
                ipAddress: data.ipAddress
            }
        });
    }

    /**
     * جلب audit logs بالفلاتر
     */
    async findMany(
        filters: {
            userId?: string;
            entityType?: string;
            entityId?: string;
            fromDate?: Date;
            toDate?: Date;
        },
        options: { skip: number; take: number }
    ) {
        const where: Prisma.AuditLogWhereInput = {};

        if (filters.userId) where.userId = filters.userId;
        if (filters.entityType) where.entityType = filters.entityType;
        if (filters.entityId) where.entityId = filters.entityId;

        if (filters.fromDate || filters.toDate) {
            where.createdAt = {};
            if (filters.fromDate) where.createdAt.gte = filters.fromDate;
            if (filters.toDate) where.createdAt.lte = filters.toDate;
        }

        return this.prisma.auditLog.findMany({
            where,
            skip: options.skip,
            take: options.take,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        role: true,
                        department: true
                    }
                }
            }
        });
    }

    /**
     * عد audit logs
     */
    async count(filters: {
        userId?: string;
        entityType?: string;
        entityId?: string;
        fromDate?: Date;
        toDate?: Date;
    }) {
        const where: Prisma.AuditLogWhereInput = {};

        if (filters.userId) where.userId = filters.userId;
        if (filters.entityType) where.entityType = filters.entityType;
        if (filters.entityId) where.entityId = filters.entityId;

        if (filters.fromDate || filters.toDate) {
            where.createdAt = {};
            if (filters.fromDate) where.createdAt.gte = filters.fromDate;
            if (filters.toDate) where.createdAt.lte = filters.toDate;
        }

        return this.prisma.auditLog.count({ where });
    }
}
