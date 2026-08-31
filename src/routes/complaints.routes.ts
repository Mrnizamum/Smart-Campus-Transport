import { Router } from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
} from '../controllers/complaints.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createComplaintSchema, updateComplaintStatusSchema } from '../validators/complaint.validator';

const router = Router();

// Student creates complaint
router.post(
  '/',
  authenticate,
  authorize(['STUDENT']),
  validate({ body: createComplaintSchema }),
  createComplaint
);

// Get complaints (Admin gets all with filters, Student/Driver gets filtered)
router.get(
  '/',
  authenticate,
  getComplaints
);

router.get(
  '/:id',
  authenticate,
  getComplaintById
);

// Admin updates status & response
router.patch(
  '/:id/status',
  authenticate,
  authorize(['ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: updateComplaintStatusSchema }),
  updateComplaintStatus
);

export default router;
