import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { getDriverMe, getDriverActiveTrip } from '../controllers/drivers.controller';

const router = Router();

router.get('/me', authenticate, requireRole('DRIVER'), getDriverMe);
router.get('/me/trips', authenticate, requireRole('DRIVER'), getDriverActiveTrip);

export default router;
