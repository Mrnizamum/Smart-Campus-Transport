import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createTripSchema, updateTripLocationSchema } from '../validators/trip.validator';
import { locationUpdateRateLimiter } from '../middleware/rateLimiter';
import {
  createTrip,
  startTrip,
  endTrip,
  updateTripLocation,
  getTrips,
  getTripById,
} from '../controllers/trips.controller';

const router = Router();

router.get('/', authenticate, getTrips);
router.get('/:id', authenticate, getTripById);

router.post('/', authenticate, requireRole('ADMIN'), validate({ body: createTripSchema }), createTrip);
router.post('/:id/start', authenticate, requireRole('DRIVER', 'ADMIN'), startTrip);
router.post('/:id/end', authenticate, requireRole('DRIVER', 'ADMIN'), endTrip);
router.post(
  '/:id/location',
  locationUpdateRateLimiter,
  authenticate,
  requireRole('DRIVER'),
  validate({ body: updateTripLocationSchema }),
  updateTripLocation
);

export default router;
