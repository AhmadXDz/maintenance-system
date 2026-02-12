import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { getPaginationParams, createPaginationResponse } from '../utils/paginationHelper';
import { AppError, BadRequestError, NotFoundError } from '../utils/customErrors';

export const createSchedule = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {
            title, description, frequency, startDate,
            priority, category, location, department
        } = req.body;

        const schedule = await prisma.maintenanceSchedule.create({
            data: {
                title,
                description,
                frequency,
                startDate: new Date(startDate),
                nextRun: new Date(startDate), // First run is at start date
                priority,
                category,
                location,
                department,
                createdById: req.user!.userId
            }
        });

        res.status(201).json({ success: true, data: schedule });
    } catch (error) {
        next(error);
    }
};

export const getScheduleById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const schedule = await prisma.maintenanceSchedule.findUnique({
            where: { id },
            include: { createdBy: { select: { fullName: true } } }
        });
        if (!schedule) {
            throw new NotFoundError('Schedule not found');
        }
        res.json({ success: true, data: schedule });
    } catch (error) {
        next(error);
    }
};

export const getAllSchedules = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPaginationParams(req.query.page as string, req.query.limit as string);

        const [schedules, total] = await prisma.$transaction([
            prisma.maintenanceSchedule.findMany({
                skip: (page - 1) * limit,
                take: limit,
                include: { createdBy: { select: { fullName: true } } },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.maintenanceSchedule.count()
        ]);

        res.json({
            success: true,
            ...createPaginationResponse(schedules, total, { page, limit, skip: (page - 1) * limit })
        });
    } catch (error) {
        next(error);
    }
};

export const updateSchedule = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const { isActive, title, description, frequency, location } = req.body;

        const schedule = await prisma.maintenanceSchedule.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(frequency && { frequency }),
                ...(location && { location }),
                ...(isActive !== undefined && { isActive })
            }
        });

        res.json({ success: true, data: schedule });
    } catch (error) {
        next(error);
    }
};

export const deleteSchedule = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        await prisma.maintenanceSchedule.delete({ where: { id } });
        res.json({ success: true, message: 'Schedule deleted' });
    } catch (error) {
        next(error);
    }
};
