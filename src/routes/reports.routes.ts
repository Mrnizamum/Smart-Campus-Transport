import { Router } from 'express';
import {
  getAttendanceReport,
  getComplaintsReport,
  getDriverAttendanceReport,
  getSystemSummaryReport,
} from '../controllers/reports.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

const router = Router();

// All reports are accessible by Admin and Transport Officers
router.use(authenticate, authorize(['ADMIN', 'TRANSPORT_OFFICER']));

router.get('/attendance', getAttendanceReport);
router.get('/complaints', getComplaintsReport);
router.get('/driver-attendance', getDriverAttendanceReport);
router.get('/summary', getSystemSummaryReport);

export default router;
