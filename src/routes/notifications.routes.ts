import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { getUserNotifications, markNotificationAsRead } from '../controllers/notifications.controller';

const router = Router();

router.get('/', authenticate, getUserNotifications);
router.post('/read', authenticate, markNotificationAsRead);

export default router;
