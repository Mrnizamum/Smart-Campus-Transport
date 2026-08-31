import { z } from 'zod';

export const createTripSchema = z.object({
  tripId: z.string().optional(),
  busId: z.string().min(1, 'busId is required'),
  routeId: z.string().min(1, 'routeId is required'),
  driverId: z.string().min(1, 'driverId is required'),
  direction: z.enum(['MORNING', 'EVENING']),
});

export const updateTripLocationSchema = z.object({
  latitude: z.number().min(-90, 'Invalid latitude').max(90, 'Invalid latitude'),
  longitude: z.number().min(-180, 'Invalid longitude').max(180, 'Invalid longitude'),
  accuracy: z.number().positive().optional(),
});
