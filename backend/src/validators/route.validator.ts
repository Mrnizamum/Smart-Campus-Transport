import { z } from 'zod';

export const createRouteSchema = z.object({
  routeId: z.string().optional(),
  name: z.string().min(1, 'Route name is required'),
  number: z.string().min(1, 'Route number is required'),
  boardingPointIds: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export const updateRouteSchema = createRouteSchema.partial();
