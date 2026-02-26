import { UserRole } from '@prisma/client';

/**
 * Base Policy Class
 * جميع الـ Policies ترث من هذا الـ Class
 */
export abstract class BasePolicy {
    /**
     * التحقق من كون المستخدم Admin
     */
    protected isAdmin(user: any): boolean {
        return user.role === UserRole.ADMIN;
    }

    /**
     * التحقق من كون المستخدم Technician
     */
    protected isTechnician(user: any): boolean {
        return user.role === UserRole.TECHNICIAN;
    }

    /**
     * التحقق من كون المستخدم Employee
     */
    protected isEmployee(user: any): boolean {
        return user.role === UserRole.EMPLOYEE;
    }

    /**
     * التحقق من كون المستخدم هو نفسه
     */
    protected isSelf(user: any, targetUserId: string): boolean {
        return user.userId === targetUserId;
    }
}
