import { auditRepository, CreateAuditLogData } from '../repositories';

/**
 * Audit Service
 * مسؤول عن تسجيل جميع العمليات الحساسة في النظام
 */
export class AuditService {
    /**
     * تسجيل عملية في Audit Log
     * Fire-and-forget pattern - لا يؤثر على الـ main flow
     */
    async log(data: {
        userId?: string;
        action: string;
        entityType: string;
        entityId?: string;
        oldValue?: any;
        newValue?: any;
        ipAddress?: string;
    }): Promise<void> {
        try {
            await auditRepository.create({
                userId: data.userId,
                action: data.action,
                entityType: data.entityType,
                entityId: data.entityId,
                oldValue: data.oldValue,
                newValue: data.newValue,
                ipAddress: data.ipAddress
            });
        } catch (error) {
            // Don't throw - audit logging should not break the main flow
            console.error('[AuditService] Failed to log audit entry:', error);
        }
    }

    /**
     * جلب Audit Logs بالفلاتر
     */
    async getAuditLogs(filters: {
        userId?: string;
        entityType?: string;
        entityId?: string;
        fromDate?: Date;
        toDate?: Date;
        page?: number;
        limit?: number;
    }) {
        const page = filters.page || 1;
        const limit = Math.min(filters.limit || 50, 100); // Max 100 per page
        const skip = (page - 1) * limit;

        const [logs, total] = await Promise.all([
            auditRepository.findMany(
                {
                    userId: filters.userId,
                    entityType: filters.entityType,
                    entityId: filters.entityId,
                    fromDate: filters.fromDate,
                    toDate: filters.toDate
                },
                { skip, take: limit }
            ),
            auditRepository.count({
                userId: filters.userId,
                entityType: filters.entityType,
                entityId: filters.entityId,
                fromDate: filters.fromDate,
                toDate: filters.toDate
            })
        ]);

        return {
            logs,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
}

export const auditService = new AuditService();
