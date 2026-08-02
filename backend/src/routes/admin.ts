import { Router } from 'express';
import { getDashboardMetrics, getCustomersList } from '../controllers/admin';
import { authenticateJWT, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/metrics', authenticateJWT as any, requireAdmin as any, getDashboardMetrics);
router.get('/customers', authenticateJWT as any, requireAdmin as any, getCustomersList);

export default router;
