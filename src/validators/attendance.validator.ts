import { z } from 'zod';

export const scanAttendanceSchema = z.object({
  qrPayload: z.union([
    z.string().min(1, 'QR payload string is required'),
    z.object({
      studentId: z.string().min(1),
      timestamp: z.number(),
      nonce: z.string().min(1),
      signature: z.string().min(1),
    }),
  ]),
  tripId: z.string().min(1, 'tripId is required'),
  scanLocation: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracy: z.number().positive().optional(),
    })
    .optional(),
});
