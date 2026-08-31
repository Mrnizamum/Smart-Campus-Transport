import { z } from 'zod';

export const recordDriverAttendanceSchema = z.object({
  driverId: z.string().optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD')
    .optional(),
  status: z.enum(['PRESENT', 'ABSENT']),
  time: z.string().optional(),
  session: z.enum(['MORNING', 'EVENING']).optional(),
  tripId: z.string().optional(),
  notes: z.string().max(500).optional(),
});
