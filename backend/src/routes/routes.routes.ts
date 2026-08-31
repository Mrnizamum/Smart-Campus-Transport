import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createRouteSchema, updateRouteSchema } from '../validators/route.validator';
import { getRoutes, getRouteById, createRoute, updateRoute } from '../controllers/routes.controller';

const router = Router();

router.get('/', authenticate, getRoutes);
router.get('/:id', authenticate, getRouteById);
router.post('/', authenticate, requireRole('ADMIN'), validate({ body: createRouteSchema }), createRoute);
router.patch('/:id', authenticate, requireRole('ADMIN'), validate({ body: updateRouteSchema }), updateRoute);

export default router;
