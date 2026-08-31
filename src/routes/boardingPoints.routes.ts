import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createBoardingPointSchema, updateBoardingPointSchema } from '../validators/boardingPoint.validator';
import {
  getBoardingPoints,
  getBoardingPointById,
  createBoardingPoint,
  updateBoardingPoint,
} from '../controllers/boardingPoints.controller';

const router = Router();

router.get('/', authenticate, getBoardingPoints);
router.get('/:id', authenticate, getBoardingPointById);
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: createBoardingPointSchema }), createBoardingPoint);
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: updateBoardingPointSchema }), updateBoardingPoint);

export default router;
