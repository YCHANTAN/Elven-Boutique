import { Router } from 'express';
import { createOrder, getOrders, getOrderById, updateOrderStatus } from '../controllers/order';
import { authenticateJWT, requireAdmin, optionalAuthenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/', optionalAuthenticateJWT as any, createOrder as any);
router.get('/', optionalAuthenticateJWT as any, getOrders as any);
router.get('/:id', optionalAuthenticateJWT as any, getOrderById as any);
router.patch('/:id/status', authenticateJWT as any, requireAdmin as any, updateOrderStatus);

export default router;
