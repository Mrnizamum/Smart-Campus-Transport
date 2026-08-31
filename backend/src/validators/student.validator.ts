import { z } from 'zod';

export const updateStudentStatusSchema = z.object({
  session: z.enum(['MORNING', 'EVENING']).optional(),
  dailyStatus: z.enum([
    'WAITING',
    'NOT_COMING',
    'BOARDED',
    'COMING',
    'PLEASE_WAIT',
    'NOT_RETURNING',
    'RETURNED',
  ]),
});
