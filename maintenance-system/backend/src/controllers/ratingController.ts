import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError, BadRequestError, ForbiddenError } from '../utils/customErrors';

export const createRating = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { requestId, score, comment } = req.body;
        const requesterId = req.user!.userId;

        const request = await prisma.maintenanceRequest.findUnique({
            where: { id: requestId }
        });

        if (!request || request.requesterId !== requesterId) {
            throw new ForbiddenError('Unauthorized or request not found');
        }

        if (!request.assignedTechnicianId) {
            throw new BadRequestError('Request must have an assigned technician to be rated');
        }

        const rating = await prisma.rating.create({
            data: {
                requestId,
                requesterId,
                technicianId: request.assignedTechnicianId,
                score,
                comment
            }
        });

        res.json({ success: true, data: rating });
    } catch (error) {
        next(error);
    }
};

export const getTechnicianStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { technicianId } = req.params;
        
        if (!technicianId || typeof technicianId !== 'string') {
            throw new BadRequestError('Invalid technician ID');
        }

        const ratings = await prisma.rating.findMany({
            where: { technicianId }
        });

        const averageScore = ratings.length > 0 
            ? ratings.reduce((acc, r) => acc + r.score, 0) / ratings.length 
            : 0;

        res.json({
            success: true,
            data: {
                totalRatings: ratings.length,
                averageScore: averageScore.toFixed(1),
                ratings
            }
        });
    } catch (error) {
        next(error);
    }
};
