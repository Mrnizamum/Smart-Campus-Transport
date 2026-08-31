import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { scanAttendanceSchema } from '../validators/attendance.validator';
import { scanRateLimiter } from '../middleware/rateLimiter';
import { scanAttendance, getAttendanceList, getAttendanceById } from '../controllers/attendance.controller';

const router = Router();

router.post(
  '/scan',
  scanRateLimiter,
  authenticate,
  requireRole('DRIVER', 'ADMIN'),
  validate({ body: scanAttendanceSchema }),
  scanAttendance
);

router.get('/', authenticate, requireRole('DRIVER', 'ADMIN', 'TRANSPORT_OFFICER'), getAttendanceList);
router.get('/:id', authenticate, requireRole('DRIVER', 'ADMIN', 'TRANSPORT_OFFICER'), getAttendanceById);

export default router;
