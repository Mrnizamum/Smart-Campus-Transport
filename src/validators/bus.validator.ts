import { z } from 'zod';

export const createBusSchema = z.object({
  busId: z.string().optional(),
  busNumber: z.string().min(1, 'busNumber is required'),
  assignedRouteId: z.string().min(1, 'assignedRouteId is required'),
  status: z.enum(['AVAILABLE', 'RUNNING', 'BREAKDOWN', 'INACTIVE']).default('AVAILABLE'),
  active: z.boolean().default(true),
});

export const updateBusSchema = createBusSchema.partial();
