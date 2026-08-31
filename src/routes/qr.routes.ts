import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { getCurrentQR } from '../controllers/qr.controller';

const router = Router();

router.get('/current', authenticate, requireRole('STUDENT'), getCurrentQR);

export default router;
