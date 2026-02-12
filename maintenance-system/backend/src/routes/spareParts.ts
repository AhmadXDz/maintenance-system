import { Router } from 'express';
import { auth, roleCheck } from '../middleware/auth';
import {
    getAllSpareParts,
    createSparePart,
    updateSparePart,
    deleteSparePart,
    addPartUsage
} from '../controllers/sparePartController';
import { validate } from '../middleware/validate';
import { addSparePartSchema, useSparePartSchema } from '../utils/validationSchemas';

const router = Router();

router.use(auth);

// Public for authenticated users (Technicians need to see parts)
router.get('/', roleCheck('ADMIN', 'TECHNICIAN'), getAllSpareParts);

// Admin only routes for managing inventory
router.post('/', roleCheck('ADMIN'), validate(addSparePartSchema), createSparePart);
router.put('/:id', roleCheck('ADMIN'), updateSparePart);
router.delete('/:id', roleCheck('ADMIN'), deleteSparePart);

// Technician route to record usage
router.post('/usage', roleCheck('TECHNICIAN', 'ADMIN'), validate(useSparePartSchema), addPartUsage);

export default router;
