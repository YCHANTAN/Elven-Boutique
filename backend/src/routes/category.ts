import { Router } from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category';
import { authenticateJWT, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getCategories);
router.post('/', authenticateJWT as any, requireAdmin as any, createCategory);
router.put('/:id', authenticateJWT as any, requireAdmin as any, updateCategory);
router.delete('/:id', authenticateJWT as any, requireAdmin as any, deleteCategory);

export default router;
