import { z } from 'zod';

export const createBreakdownSchema = z.object({
  busId: z.string().min(1, 'busId is required'),
  tripId: z.string().optional(),
  issueType: z
    .enum([
      'ENGINE_FAILURE',
      'FLAT_TYRE',
      'BRAKE_ISSUE',
      'ELECTRICAL',
      'ACCIDENT',
      'FUEL_EMPTY',
      'OVERHEATING',
      'OTHER',
    ])
    .default('OTHER')
    .optional(),
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    accuracy: z.number().positive().optional(),
  }),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  replacementBusId: z.string().optional(),
});

export const updateBreakdownSchema = z.object({
  status: z.enum(['REPORTED', 'BEING_HANDLED', 'ACKNOWLEDGED', 'RESOLVED']),
  replacementBusId: z.string().optional(),
});
