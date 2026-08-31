import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createBreakdownSchema, updateBreakdownSchema } from '../validators/breakdown.validator';
import { createBreakdown, getBreakdowns, updateBreakdown } from '../controllers/breakdowns.controller';

const router = Router();

router.post('/', authenticate, requireRole('DRIVER', 'ADMIN'), validate({ body: createBreakdownSchema }), createBreakdown);
router.get('/', authenticate, getBreakdowns);
router.patch('/:id', authenticate, requireRole('ADMIN', 'DRIVER'), validate({ body: updateBreakdownSchema }), updateBreakdown);

export default router;
