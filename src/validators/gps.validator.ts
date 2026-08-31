import { z } from 'zod';

export const updateGPSLocationSchema = z.object({
  busId: z.string().min(1, 'busId is required'),
  latitude: z.number().min(-90).max(90, 'Latitude must be between -90 and 90'),
  longitude: z.number().min(-180).max(180, 'Longitude must be between -180 and 180'),
  timestamp: z.string().optional(),
  tripId: z.string().optional(),
  accuracy: z.number().nonnegative().optional(),
  speed: z.number().nonnegative().optional(),
  heading: z.number().min(0).max(360).optional(),
  source: z
    .enum(['DRIVER_PHONE', 'COLLEGE_BUS_GPS', 'VEHICLE_OBD', 'SIMULATOR', 'OTHER'])
    .default('DRIVER_PHONE')
    .optional(),
});
