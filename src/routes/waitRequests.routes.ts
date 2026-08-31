import { Router } from 'express';
import {
  createWaitRequest,
  getWaitRequests,
  updateWaitRequest,
  acceptWaitRequest,
  rejectWaitRequest,
} from '../controllers/waitRequests.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import {
  createWaitRequestSchema,
  updateWaitRequestSchema,
  processWaitRequestSchema,
} from '../validators/waitRequest.validator';

const router = Router();

// Student creates wait request
router.post(
  '/',
  authenticate,
  authorize(['STUDENT']),
  validate({ body: createWaitRequestSchema }),
  createWaitRequest
);

// Driver / Admin accepts wait request
router.post(
  '/accept',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: processWaitRequestSchema }),
  acceptWaitRequest
);

router.post(
  '/:id/accept',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  acceptWaitRequest
);

// Driver / Admin rejects wait request
router.post(
  '/reject',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: processWaitRequestSchema }),
  rejectWaitRequest
);

router.post(
  '/:id/reject',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  rejectWaitRequest
);

// Query wait requests
router.get('/', authenticate, getWaitRequests);

// Status update
router.patch(
  '/:id/status',
  authenticate,
  authorize(['DRIVER', 'ADMIN', 'TRANSPORT_OFFICER']),
  validate({ body: updateWaitRequestSchema }),
  updateWaitRequest
);

export default router;
