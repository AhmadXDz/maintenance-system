import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { getPaginationParams, createPaginationResponse } from '../utils/paginationHelper';
import { AppError, BadRequestError, NotFoundError, ConflictError } from '../utils/customErrors';

// Get all spare parts
export const getAllSpareParts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPaginationParams(req.query.page as string, req.query.limit as string);

        const [parts, total] = await prisma.$transaction([
            prisma.sparePart.findMany({
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { name: 'asc' }
            }),
            prisma.sparePart.count()
        ]);

        res.json({
            success: true,
            ...createPaginationResponse(parts, total, { page, limit, skip: (page - 1) * limit })
        });
    } catch (error) {
        next(error);
    }
};

// Add spare part usage to a request
export const addPartUsage = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { requestId, partId, quantity } = req.body;

        if (!requestId || !partId || !quantity) {
            throw new BadRequestError('Missing required fields');
        }

        // Check stock
        const part = await prisma.sparePart.findUnique({ where: { id: partId } });
        if (!part || part.stock < quantity) {
            throw new BadRequestError('Insufficient stock or part not found');
        }

        // Transaction: Add usage and decrement stock
        const [usage] = await prisma.$transaction([
            prisma.sparePartUsage.create({
                data: { requestId, partId, quantity }
            }),
            prisma.sparePart.update({
                where: { id: partId },
                data: { stock: { decrement: quantity } }
            })
        ]);

        res.json({ success: true, data: usage });
    } catch (error) {
        next(error);
    }
};

// Create a new spare part
export const createSparePart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { name, stock, minStock, cost, description, unit } = req.body;

        if (!name) {
            throw new BadRequestError('Part name is required');
        }

        const existingPart = await prisma.sparePart.findUnique({ where: { name } });
        if (existingPart) {
            throw new ConflictError('Spare part with this name already exists');
        }

        const part = await prisma.sparePart.create({
            data: {
                name,
                description,
                unit: unit || 'pcs',
                stock: stock !== undefined ? parseInt(String(stock)) : 0,
                minStock: minStock !== undefined ? parseInt(String(minStock)) : 5,
                cost: cost ? parseFloat(String(cost)) : null,
            }
        });

        res.status(201).json({ success: true, data: part });
    } catch (error) {
        next(error);
    }
};

// Update spare part details
export const updateSparePart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { name, stock, minStock, cost, description, unit } = req.body;


        const updatedPart = await prisma.sparePart.update({
            where: { id: id as string },
            data: {
                name,
                description,
                unit,
                stock: stock !== undefined ? parseInt(stock) : undefined,
                minStock: minStock !== undefined ? parseInt(minStock) : undefined,
                cost: cost !== undefined ? parseFloat(cost) : undefined,
            }
        });

        res.json({ success: true, data: updatedPart });
    } catch (error) {
        next(error);
    }
};

// Delete spare part
export const deleteSparePart = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        await prisma.sparePart.delete({ where: { id: id as string } });

        res.json({ success: true, message: 'Spare part deleted successfully' });
    } catch (error) {
        next(error);
    }
};
