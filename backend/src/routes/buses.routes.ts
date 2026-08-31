import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createBusSchema, updateBusSchema } from '../validators/bus.validator';
import { getBuses, getBusById, createBus, updateBus } from '../controllers/buses.controller';

const router = Router();

router.get('/', authenticate, getBuses);
router.get('/:id', authenticate, getBusById);
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: createBusSchema }), createBus);
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: updateBusSchema }), updateBus);

export default router;
