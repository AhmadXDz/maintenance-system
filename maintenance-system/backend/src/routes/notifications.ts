import { Router } from 'express';
import { auth } from '../middleware/auth';
import { getNotifications, markAllAsRead, markAsRead, deleteNotification, deleteAllNotifications } from '../controllers/notificationController';

const router = Router();

// All notification routes require authentication
router.use(auth);

router.get('/', getNotifications);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/:id', deleteNotification);
router.delete('/', deleteAllNotifications);

export default router;
