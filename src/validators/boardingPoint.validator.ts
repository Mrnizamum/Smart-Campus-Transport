import { z } from 'zod';

export const createBoardingPointSchema = z.object({
  boardingPointId: z.string().optional(),
  name: z.string().min(1, 'Boarding point name is required'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  sequence: z.number().int().nonnegative(),
  active: z.boolean().default(true),
});

export const updateBoardingPointSchema = createBoardingPointSchema.partial();
