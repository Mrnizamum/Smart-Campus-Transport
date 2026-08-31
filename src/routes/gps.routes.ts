import { Router } from 'express';
import { updateLocation, getLatestBusLocation, getTripGPSHistory } from '../controllers/gps.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { updateGPSLocationSchema } from '../validators/gps.validator';
import { locationUpdateRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Location ingestion endpoint (accessible by DRIVER, ADMIN, or authenticated IoT hardware gateway)
router.post(
  '/update-location',
  locationUpdateRateLimiter,
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: updateGPSLocationSchema }),
  updateLocation
);

// Alias: /gps/location
router.post(
  '/location',
  locationUpdateRateLimiter,
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: updateGPSLocationSchema }),
  updateLocation
);

// Query latest bus location
router.get(
  '/bus/:busId',
  authenticate,
  getLatestBusLocation
);

// Query historical GPS tracking points for a trip
router.get(
  '/trip/:tripId',
  authenticate,
  getTripGPSHistory
);

export default router;
