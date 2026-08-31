import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { updateStudentStatusSchema } from '../validators/student.validator';
import {
  getStudentMe,
  getStudentTransportInfo,
  updateStudentDailyStatus,
  getStudentById,
} from '../controllers/students.controller';

const router = Router();

router.get('/me', authenticate, requireRole('STUDENT'), getStudentMe);
router.get('/me/transport', authenticate, requireRole('STUDENT'), getStudentTransportInfo);
router.patch('/me/status', authenticate, requireRole('STUDENT'), validate({ body: updateStudentStatusSchema }), updateStudentDailyStatus);
router.patch('/me/daily-status', authenticate, requireRole('STUDENT'), validate({ body: updateStudentStatusSchema }), updateStudentDailyStatus);
router.get('/:id', authenticate, requireRole('ADMIN', 'DRIVER', 'TRANSPORT_OFFICER'), getStudentById);

export default router;
