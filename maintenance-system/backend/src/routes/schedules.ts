import { Router } from 'express';
import {
    createSchedule,
    getScheduleById,
    getAllSchedules,
    updateSchedule,
    deleteSchedule
} from '../controllers/scheduleController';
import { auth, roleCheck } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createScheduleSchema } from '../utils/validationSchemas';

const router = Router();

router.use(auth);

// Only Admins can manage schedules? Or maybe Technicians too?
// For now restricting to ADMIN.
router.post('/', roleCheck('ADMIN'), validate(createScheduleSchema), createSchedule);
router.get('/', roleCheck('ADMIN', 'TECHNICIAN'), getAllSchedules);
router.get('/:id', roleCheck('ADMIN'), getScheduleById);
router.patch('/:id', roleCheck('ADMIN'), updateSchedule);
router.delete('/:id', roleCheck('ADMIN'), deleteSchedule);

export default router;
