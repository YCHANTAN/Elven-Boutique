import { Router } from 'express';
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/product';
import { authenticateJWT, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authenticateJWT as any, requireAdmin as any, createProduct);
router.put('/:id', authenticateJWT as any, requireAdmin as any, updateProduct);
router.delete('/:id', authenticateJWT as any, requireAdmin as any, deleteProduct);

export default router;
