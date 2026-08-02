import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { sendSuccess, sendError } from '../utils/response';

const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
});

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            products: {
              where: { deletedAt: null },
            },
          },
        },
      },
    });
    return sendSuccess(res, categories);
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return sendError(res, 'Internal server error fetching categories');
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const validation = categorySchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const { name, description } = validation.data;

    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) {
      return sendError(res, 'Category name already exists', 400);
    }

    const category = await prisma.category.create({
      data: { name, description },
    });

    return sendSuccess(res, category, 201);
  } catch (error: any) {
    console.error('Error creating category:', error);
    return sendError(res, 'Internal server error creating category');
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid category ID', 400);
    }

    const validation = categorySchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const { name, description } = validation.data;

    // Check if another category has the same name
    const existing = await prisma.category.findFirst({
      where: { name, NOT: { id } },
    });
    if (existing) {
      return sendError(res, 'Another category with this name already exists', 400);
    }

    const category = await prisma.category.update({
      where: { id },
      data: { name, description },
    });

    return sendSuccess(res, category);
  } catch (error: any) {
    console.error('Error updating category:', error);
    return sendError(res, 'Internal server error updating category');
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid category ID', 400);
    }

    // Check if products exist in this category (only count active/inactive, not soft-deleted)
    const productCount = await prisma.product.count({
      where: { categoryId: id, deletedAt: null },
    });

    if (productCount > 0) {
      return sendError(
        res,
        `Cannot delete category. There are ${productCount} active products belonging to this category. Please reassign or delete the products first.`,
        400
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    return sendSuccess(res, { message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting category:', error);
    return sendError(res, 'Internal server error deleting category');
  }
};
