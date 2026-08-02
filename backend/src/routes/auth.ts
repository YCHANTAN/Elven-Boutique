import { Router } from 'express';
import { login, register, getMe } from '../controllers/auth';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', authenticateJWT as any, getMe as any);

export default router;
