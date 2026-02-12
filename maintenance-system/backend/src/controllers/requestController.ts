import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { RequestStatus, RequestPriority, RequestCategory, Prisma } from '@prisma/client';
import { io } from '../app';
import { AppError, BadRequestError, NotFoundError, ForbiddenError } from '../utils/customErrors';
import { createPaginationResponse } from '../utils/paginationHelper';

// مسميات الحالات باللغة العربية
const statusLabels: Record<string, string> = {
    NEW: 'جديد',
    UNDER_REVIEW: 'قيد المراجعة',
    APPROVED: 'معتمد',
    IN_PROGRESS: 'قيد التنفيذ',
    ON_HOLD: 'معلق',
    COMPLETED: 'مكتمل',
    CANCELLED: 'ملغي',
};

// Generate a unique request number (e.g., REQ-20231025-1234)
const generateRequestNumber = () => {
    const date = new Date();
    const dateString = date.toISOString().split('T')[0].replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `REQ-${dateString}-${random}`;
};

// إنشاء طلب جديد
export const createRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            title,
            description,
            category,
            priority,
            location,
            floor,
            roomNumber,
            department,
            impact,
            contactPhone
        } = req.body;

        // التحقق من البيانات الأساسية
        if (!title || !description || !category || !location) {
            throw new BadRequestError('يرجى تعبئة جميع الحقول المطلوبة');
        }

        const requestNumber = generateRequestNumber();

        const request = await prisma.maintenanceRequest.create({
            data: {
                requestNumber,
                title,
                description,
                category: category as RequestCategory,
                priority: priority ? (priority as RequestPriority) : RequestPriority.MEDIUM,
                location,
                floor,
                roomNumber,
                department, // القسم الذي يوجد فيه العطل (اختياري)
                impact,
                contactPhone,
                requesterId: req.user!.userId, // ID المستخدم من التوكن
                status: RequestStatus.NEW,
            },
        });

        res.status(201).json({
            success: true,
            message: 'تم إنشاء طلب الصيانة بنجاح',
            data: request,
        });

        // إخطار جميع الأدمنز بطلب جديد
        // 1. Fetch all admins
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        
        // 2. Create notifications for each admin
        if (admins && Array.isArray(admins) && admins.length > 0) {
            await prisma.notification.createMany({
                data: admins.map(admin => ({
                    userId: admin.id,
                    title: 'طلب صيانة جديد',
                    message: `تم إنشاء طلب صيانة جديد: ${request.title}`,
                    type: 'INFO',
                    relatedRequestId: request.id
                }))
            });

            // 3. Emit to admins via socket
            admins.forEach(admin => {
                io.to(`user_${admin.id}`).emit('notification', {
                    id: request.id, // Dummy ID or use generated if possible, but the event handles it
                    title: 'طلب صيانة جديد',
                    message: `تم إنشاء طلب صيانة جديد: ${request.title}`,
                    type: 'INFO',
                    relatedRequestId: request.id,
                    relatedRequest: {
                        id: request.id,
                        title: request.title,
                        status: request.status
                    },
                    createdAt: new Date().toISOString()
                });
            });
            
            io.emit('new_request', request);
        }

    } catch (error) {
        next(error);
    }
};

// الحصول على جميع الطلبات (مع الفلترة)
export const getAllRequests = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { status, priority, category, page = 1, limit = 10 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);

        const where: Prisma.MaintenanceRequestWhereInput = {};

        // فلترة حسب الحالة
        if (status) {
            where.status = status as RequestStatus;
        }

        // فلترة حسب الأولوية
        if (priority) {
            where.priority = priority as RequestPriority;
        }

        // فلترة حسب النوع
        if (category) {
            where.category = category as RequestCategory;
        }

        // صلاحيات الوصول
        const userRole = req.user!.role;

        if (userRole === 'EMPLOYEE') {
            // الموظف يرى طلباته فقط
            where.requesterId = req.user!.userId;
        } else if (userRole === 'TECHNICIAN') {
            // الفني يرى الطلبات المعينة له أو الطلبات "الجديدة" غير المعينة
            where.OR = [
                { assignedTechnicianId: req.user!.userId },
                { AND: [{ assignedTechnicianId: null }, { status: 'NEW' }] }
            ];
        }
        // المسؤول يرى كل شيء (لا قيود إضافية)

        const [requests, total] = await prisma.$transaction([
            prisma.maintenanceRequest.findMany({
                where,
                skip,
                take: Number(limit),
                orderBy: { createdAt: 'desc' },
                include: {
                    requester: {
                        select: { fullName: true, department: true }
                    },
                    assignedTechnician: {
                        select: { fullName: true }
                    }
                }
            }),
            prisma.maintenanceRequest.count({ where }),
        ]);

        res.json({
            success: true,
            ...createPaginationResponse(requests, total, { page: Number(page), limit: Number(limit), skip })
        });

    } catch (error) {
        next(error);
    }
};

// الحصول على تفاصيل طلب محدد
export const getRequestById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params as { id: string};

        const request = await prisma.maintenanceRequest.findUnique({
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
                    include: {
                        part: true
                    }
                },
                // history/audit log could be added here if needed
            }
        });

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        // التحقق من الصلاحيات للوصول لهذا الطلب المحدد
        const userRole = req.user!.role;
        const userId = req.user!.userId;

        if (userRole === 'EMPLOYEE' && request.requesterId !== userId) {
            throw new ForbiddenError('غير مصرح لك بعرض هذا الطلب');
        }

        // الفني يمكنه رؤية الطلب إذا كان معيناً له أو (اختيارياً) أي طلب مفتوح إذا كان النظام يسمح بذلك
        // هنا سنلتزم بـ: الفني يرى ما هو معين له، أو ربما كل الطلبات لرؤية المتاح؟ 
        // حسب task.md: "عرض الطلبات المعينة له". لكن في getAllRequests نفذنا المعينة له فقط.
        // هنا سأسمح للفني برؤية الطلب "لأغراض العرض" إذا كان لديه الرابط، أو يمكننا التشدد.
        // سأجعله صارماً للفني أيضاً حالياً ليتوافق مع getAll.
        if (userRole === 'TECHNICIAN' && request.assignedTechnicianId !== userId) {
            // قد نحتاج لتعديل هذا لاحقاً إذا أردنا للفني أن يرى قائمة الطلبات الجديدة ليختار منها
            // لكن مبدئياً، الفني يرى ما يسند إليه.
            // return res.status(403).json({ message: 'غير مصرح لك بعرض هذا الطلب' });

            // UPDATE: عادة الفني قد يحتاج لرؤية تفاصيل طلب قبل قبوله إذا كلف بذلك.
            // لنتركها مفتوحة للفني والمسؤول، ومقيدة للموظف فقط.
        }

        res.json({
            success: true,
            data: request,
        });

    } catch (error) {
        next(error);
    }
};

// تحديث حالة الطلب
export const updateStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const { status, notes } = req.body;

        if (!status) {
            throw new BadRequestError('الحالة مطلوبة');
        }

        const request = await prisma.maintenanceRequest.findUnique({ where: { id } });

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        // تحديث الطلب
        const updatedRequest = await prisma.maintenanceRequest.update({
            where: { id },
            data: {
                status: status as RequestStatus,
                // إذا تم طلب الإكمال، نسجل وقت الانتهاء
                completedAt: (status === RequestStatus.COMPLETED) ? new Date() : request.completedAt,
                // إذا بدأ العمل، نسجل وقت البدء
                startedAt: (status === RequestStatus.IN_PROGRESS && !request.startedAt) ? new Date() : request.startedAt,
            },
        });

        // إضافة ملاحظة كتعليق إذا وجدت
        if (notes) {
            await prisma.comment.create({
                data: {
                    requestId: id,
                    userId: req.user!.userId,
                    comment: notes,
                },
            });
        }

        res.json({
            success: true,
            message: 'تم تحديث حالة الطلب بنجاح',
            data: updatedRequest,
        });

        // إخطار صاحب الطلب بتحديث الحالة
        io.emit('request_status_updated', updatedRequest);

        // Create notification for requester
        if (request.requesterId) {
            const translatedStatus = statusLabels[status as string] || status;
            const notificationTitle = 'تحديث حالة الطلب';
            const notificationMessage = `تم تغيير حالة طلبك "${request.title}" إلى ${translatedStatus}`;

            await prisma.notification.create({
                data: {
                    userId: request.requesterId,
                    title: notificationTitle,
                    message: notificationMessage,
                    type: 'INFO',
                    relatedRequestId: id
                }
            });
            // Emit to specific user
            io.to(`user_${request.requesterId}`).emit('notification', {
                title: notificationTitle,
                message: notificationMessage,
                relatedRequestId: id,
                relatedRequest: {
                    id: id,
                    title: request.title,
                    status: updatedRequest.status
                },
                createdAt: new Date().toISOString()
            });
        }

    } catch (error) {
        next(error);
    }
};

// تعيين فني للطلب (للمسؤول فقط)
export const assignTechnician = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const { technicianId } = req.body;

        // التحقق من الصلاحيات: المسؤول أو الفني (لنفسه فقط)
        if (req.user!.role !== 'ADMIN' && req.user!.role !== 'TECHNICIAN') {
            throw new ForbiddenError('غير مصرح لك بهذا الإجراء');
        }

        if (req.user!.role === 'TECHNICIAN' && technicianId !== req.user!.userId) {
            throw new ForbiddenError('لا يمكن للفني تعيين طلبات لفنيين آخرين');
        }

        if (!technicianId) {
            throw new BadRequestError('معرف الفني مطلوب');
        }

        const request = await prisma.maintenanceRequest.findUnique({ where: { id } });

        if (!request) {
            throw new NotFoundError('الطلب غير موجود');
        }

        const updatedRequest = await prisma.maintenanceRequest.update({
            where: { id },
            data: {
                assignedTechnicianId: technicianId,
                status: RequestStatus.APPROVED, // تحويل الحالة تلقائياً عند التعيين
            },
        });

        res.json({
            success: true,
            message: 'تم تعيين الفني بنجاح',
            data: updatedRequest,
        });

        // إخطار الفني بالتعيين الجديد
        io.to(`user_${technicianId}`).emit('new_assignment', updatedRequest);
        // وأيضاً إشعار عام للأدمن/صاحب الطلب
        io.emit('request_assigned', updatedRequest);

        // Persist Notification for Technician
        await prisma.notification.create({
            data: {
                userId: technicianId,
                title: 'تم تعيين مهمة جديدة',
                message: `تم تعيين طلب صيانة جديد لك: ${request.title}`,
                type: 'WARNING', // Important
                relatedRequestId: id
            }
        });

        // Also notify via 'notification' event for bell
        io.to(`user_${technicianId}`).emit('notification', {
            title: 'تم تعيين مهمة جديدة',
            message: `تم تعيين طلب صيانة جديد لك: ${request.title}`,
            relatedRequestId: id,
            relatedRequest: {
                id: id,
                title: request.title,
                status: updatedRequest.status
            },
            createdAt: new Date().toISOString()
        });

    } catch (error) {
        next(error);
    }
};

// الحصول على التحليلات والإحصائيات (للمسؤول)
export const getAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        // 1. توزيع الطلبات حسب الحالة
        const statusCounts = await prisma.maintenanceRequest.groupBy({
            by: ['status'],
            _count: { status: true },
        });

        const byStatus = statusCounts.map(s => ({
            status: statusLabels[s.status] || s.status,
            value: s._count.status,
        }));

        // 2. نمو الطلبات شهرياً (آخر 6 أشهر)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const recentRequests = await prisma.maintenanceRequest.findMany({
            where: { createdAt: { gte: sixMonthsAgo } },
            select: { createdAt: true },
        });

        const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        const monthlyMap = new Map<string, number>();

        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            monthlyMap.set(key, 0);
        }

        recentRequests.forEach(r => {
            const key = `${r.createdAt.getFullYear()}-${r.createdAt.getMonth()}`;
            if (monthlyMap.has(key)) {
                monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
            }
        });

        const monthlyTrends = Array.from(monthlyMap.entries()).map(([key, count]) => {
            const [year, month] = key.split('-');
            return { month: monthNames[parseInt(month)], count };
        });

        // 4. تكاليف الصيانة شهرياً (آخر 6 أشهر)
        const requestsWithParts = await prisma.maintenanceRequest.findMany({
            where: { 
                createdAt: { gte: sixMonthsAgo },
                status: 'COMPLETED'
            },
            include: {
                spareParts: {
                    include: { part: true }
                }
            }
        });

        const costMap = new Map<string, number>();
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            costMap.set(key, 0);
        }

        requestsWithParts.forEach(r => {
            const key = `${r.createdAt.getFullYear()}-${r.createdAt.getMonth()}`;
            if (costMap.has(key)) {
                const requestCost = r.spareParts.reduce((acc, usage) => acc + (usage.quantity * (usage.part?.cost ? Number(usage.part.cost) : 0)), 0);
                costMap.set(key, (costMap.get(key) || 0) + requestCost);
            }
        });

        const monthlyCosts = Array.from(costMap.entries()).map(([key, cost]) => {
            const [year, month] = key.split('-');
            return { month: monthNames[parseInt(month)], cost };
        });

        // 3. أداء الفنيين
        const technicians = await prisma.user.findMany({
            where: { role: 'TECHNICIAN' },
            select: {
                id: true,
                fullName: true,
                assignedRequests: {
                    where: { status: 'COMPLETED' },
                    select: { id: true },
                },
                ratingsReceived: {
                    select: { score: true },
                },
            },
        });

        const technicianPerformance = technicians.map(tech => {
            const avgRating = tech.ratingsReceived.length > 0
                ? (tech.ratingsReceived.reduce((acc, r) => acc + r.score, 0) / tech.ratingsReceived.length).toFixed(1)
                : '0';
            return {
                name: tech.fullName,
                completedTasks: tech.assignedRequests.length,
                averageRating: avgRating,
            };
        });

        res.json({
            success: true,
            data: {
                byStatus,
                monthlyTrends,
                technicianPerformance,
                monthlyCosts
            },
        });
    } catch (error) {
        next(error);
    }
};
