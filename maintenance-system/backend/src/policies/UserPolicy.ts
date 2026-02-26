import { BasePolicy } from './BasePolicy';

/**
 * User Policy
 * يحدد من يستطيع القيام بأي عمليات على المستخدمين
 */
export class UserPolicy extends BasePolicy {
    /**
     * هل يستطيع عرض جميع المستخدمين؟
     */
    canViewAll(user: any): boolean {
        // Admin فقط يستطيع عرض جميع المستخدمين
        return this.isAdmin(user);
    }

    /**
     * هل يستطيع إنشاء مستخدم جديد؟
     */
    canCreate(user: any): boolean {
        // Admin فقط يستطيع إنشاء مستخدمين جدد
        return this.isAdmin(user);
    }

    /**
     * هل يستطيع تحديث بيانات مستخدم؟
     */
    canUpdate(user: any, targetUser: any): boolean {
        // Admin: يستطيع تحديث أي مستخدم
        if (this.isAdmin(user)) return true;

        // User: يستطيع تحديث بياناته الشخصية فقط (مثل تغيير كلمة المرور)
        return this.isSelf(user, targetUser.id);
    }

    /**
     * هل يستطيع حذف مستخدم؟
     */
    canDelete(user: any, targetUser: any): boolean {
        // Admin فقط، ولا يستطيع حذف نفسه
        return this.isAdmin(user) && !this.isSelf(user, targetUser.id);
    }

    /**
     * هل يستطيع تفعيل/تعطيل مستخدم؟
     */
    canToggleStatus(user: any, targetUser: any): boolean {
        // Admin فقط، ولا يستطيع تعطيل نفسه
        return this.isAdmin(user) && !this.isSelf(user, targetUser.id);
    }
}
