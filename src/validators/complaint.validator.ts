import { z } from 'zod';

export const createComplaintSchema = z.object({
  busId: z.string().min(1, 'busId is required'),
  category: z.enum([
    'RASH_DRIVING',
    'BUS_DELAY',
    'OVERCROWDING',
    'CLEANLINESS',
    'AC_ISSUE',
    'STAFF_BEHAVIOR',
    'ROUTE_DEVIATION',
    'OTHER',
  ]),
  description: z.string().min(5, 'Description must be at least 5 characters long').max(1000),
  photoUrl: z.string().url('photoUrl must be a valid URL').optional().or(z.literal('')),
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED']),
  adminResponse: z.string().max(1000).optional(),
});
