import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { getDashboardOverview } from '../controllers/admin.controller';

const router = Router();

router.get('/overview', authenticate, requireRole('ADMIN', 'TRANSPORT_OFFICER'), getDashboardOverview);

export default router;
