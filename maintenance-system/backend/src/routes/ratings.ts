import { Router } from 'express';
import { auth, roleCheck } from '../middleware/auth';
import { createRating, getTechnicianStats } from '../controllers/ratingController';
import { validate } from '../middleware/validate';
import { createRatingSchema } from '../utils/validationSchemas';

const router = Router();

router.use(auth);

router.post('/', roleCheck('EMPLOYEE'), validate(createRatingSchema), createRating);
router.get('/technician/:technicianId', roleCheck('ADMIN'), getTechnicianStats);

export default router;
