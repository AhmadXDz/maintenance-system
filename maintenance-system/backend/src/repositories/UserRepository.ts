import { BaseRepository } from './BaseRepository';
import { UserRole, Prisma } from '@prisma/client';

export interface CreateUserData {
    username: string;
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
    department?: string;
    phone?: string;
    isActive: boolean;
}

/**
 * User Repository
 * مسؤول عن جميع عمليات قاعدة البيانات للمستخدمين
 */
export class UserRepository extends BaseRepository {
    /**
     * البحث عن مستخدم بالـ ID
     */
    async findById(id: string) {
        return this.prisma.user.findFirst({
            where: { id, isDeleted: false },
            select: {
                id: true,
                username: true,
                email: true,
                fullName: true,
                role: true,
                department: true,
                phone: true,
                isActive: true,
                createdAt: true
            }
        });
    }

    /**
     * البحث عن مستخدم باسم المستخدم أو البريد
     */
    async findByUsernameOrEmail(username: string) {
        return this.prisma.user.findFirst({
            where: {
                isDeleted: false,
                OR: [
                    { username: { equals: username, mode: 'insensitive' } },
                    { email: { equals: username, mode: 'insensitive' } }
                ]
            }
        });
    }

    /**
     * البحث عن مستخدم باسم المستخدم
     */
    async findByUsername(username: string) {
        return this.prisma.user.findFirst({
            where: { username: { equals: username, mode: 'insensitive' }, isDeleted: false }
        });
    }

    /**
     * إنشاء مستخدم جديد
     */
    async create(data: CreateUserData) {
        return this.prisma.user.create({
            data,
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                department: true,
                isActive: true
            }
        });
    }

    /**
     * جلب جميع المستخدمين مع pagination
     */
    async findMany(options: { skip: number; take: number }) {
        return this.prisma.user.findMany({
            where: { isDeleted: false },
            skip: options.skip,
            take: options.take,
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                department: true,
                isActive: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    /**
     * عد جميع المستخدمين
     */
    async count() {
        return this.prisma.user.count({
            where: { isDeleted: false }
        });
    }

    /**
     * تحديث حالة المستخدم (تفعيل/تعطيل)
     */
    async toggleStatus(id: string, isActive: boolean) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                username: true,
                fullName: true,
                isActive: true
            }
        });
    }

    /**
     * تحديث كلمة المرور
     */
    async updatePassword(id: string, hashedPassword: string) {
        return this.prisma.user.update({
            where: { id },
            data: { password: hashedPassword }
        });
    }

    /**
     * حذف مستخدم
     */
    async delete(id: string) {
        return this.prisma.user.update({
            where: { id },
            data: { 
                isDeleted: true,
                isActive: false // Also deactivate on delete
            }
        });
    }

    /**
     * تحديث الملف الشخصي (الاسم)
     */
    async updateProfile(id: string, data: { fullName: string }) {
        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                username: true,
                fullName: true,
                email: true,
                role: true,
                department: true,
                phone: true,
            }
        });
    }

    /**
     * جلب جميع المستخدمين بدور محدد
     */
    async findByRole(role: UserRole) {
        return this.prisma.user.findMany({
            where: { role, isDeleted: false },
            select: {
                id: true,
                fullName: true,
                email: true
            }
        });
    }

    /**
     * جلب الفنيين مع إحصائيات الأداء
     */
    async findTechniciansWithStats() {
        return this.prisma.user.findMany({
            where: { role: 'TECHNICIAN', isDeleted: false },
            select: {
                id: true,
                fullName: true,
                assignedRequests: {
                    where: { status: 'COMPLETED' },
                    select: { id: true }
                },
                ratingsReceived: {
                    select: { score: true }
                }
            }
        });
    }
}
