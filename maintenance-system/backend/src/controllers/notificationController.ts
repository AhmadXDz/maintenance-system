import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { getPaginationParams, createPaginationResponse } from '../utils/paginationHelper';
import { AppError, NotFoundError } from '../utils/customErrors';

// Get notifications for the current user
export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;
        const { page, limit } = getPaginationParams(req.query.page as string, req.query.limit as string);
        const skip = (page - 1) * limit;

        const [notifications, total] = await prisma.$transaction([
            prisma.notification.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
                include: {
                    relatedRequest: {
                        select: { id: true, requestNumber: true, title: true, status: true }
                    } // Include related request info for navigation
                }
            }),
            prisma.notification.count({ where: { userId } }),
        ]);

        // Get unread count separately to always show accurate badge count
        const unreadCount = await prisma.notification.count({
            where: { userId, isRead: false }
        });

        const paginationResponse = createPaginationResponse(notifications, total, { page, limit, skip });

        res.json({
            success: true,
            data: {
                notifications: paginationResponse.data,
                unreadCount,
                pagination: paginationResponse.pagination
            }
        });
    } catch (error) {
        next(error);
    }
};

// Mark a single notification as read
export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params as { id: string };
        const userId = req.user!.userId;

        // Use updateMany to ensure the notification belongs to the user
        // even if ID is correct, we shouldn't update others' notifications (though UUID makes it hard to guess)
        const result = await prisma.notification.updateMany({
            where: { id, userId },
            data: { isRead: true }
        });

        if (result.count === 0) {
            // Either not found or already read (if we filtered by isRead: false) or not owned by user
            // But here we just want to ensure it is marked read.
             throw new NotFoundError('Notification not found or access denied');
        }

        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        next(error);
    }
};

// Mark all notifications as read for the current user
export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;

        await prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true }
        });

        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        next(error);
    }
};

// Delete a single notification
export const deleteNotification = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params as { id: string };
        const userId = req.user!.userId;

        const result = await prisma.notification.deleteMany({
            where: { id, userId }
        });

        if (result.count === 0) {
            throw new NotFoundError('Notification not found or access denied');
        }

        res.json({ success: true, message: 'Notification deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete all notifications for the current user
export const deleteAllNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.userId;

        await prisma.notification.deleteMany({
            where: { userId }
        });

        res.json({ success: true, message: 'All notifications deleted successfully' });
    } catch (error) {
        next(error);
    }
};
