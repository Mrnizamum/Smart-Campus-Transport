import { z } from 'zod';

export const createWaitRequestSchema = z.object({
  tripId: z.string().optional(),
  busId: z.string().optional(),
  boardingPointId: z.string().optional(),
  boardingPoint: z.string().optional(),
  requestedWaitMinutes: z.number().int().positive().max(60).default(5).optional(),
  requestedWaitTime: z.string().optional(),
});

export const updateWaitRequestSchema = z.object({
  status: z.enum([
    'PENDING',
    'ACCEPTED',
    'REJECTED',
    'WAITING',
    'PICKED_UP',
    'MISSED',
    'CANCELLED',
  ]),
});

export const processWaitRequestSchema = z.object({
  requestId: z.string().min(1, 'requestId is required'),
  reason: z.string().max(200).optional(),
});
