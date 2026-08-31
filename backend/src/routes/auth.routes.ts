import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { verifyAuthToken } from '../controllers/auth.controller';

const router = Router();

router.post('/verify', authenticate, verifyAuthToken);

export default router;
