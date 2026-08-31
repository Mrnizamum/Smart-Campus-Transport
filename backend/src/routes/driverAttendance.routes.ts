import { Router } from 'express';
import {
  recordDriverAttendance,
  getDriverAttendanceList,
  getDriverAttendanceById,
} from '../controllers/driverAttendance.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { recordDriverAttendanceSchema } from '../validators/driverAttendance.validator';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: recordDriverAttendanceSchema }),
  recordDriverAttendance
);

router.get(
  '/',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  getDriverAttendanceList
);

router.get(
  '/:id',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  getDriverAttendanceById
);

export default router;
