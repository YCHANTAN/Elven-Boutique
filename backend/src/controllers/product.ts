import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/auth';
import { ProductStatus } from '@prisma/client';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  image: z.string().url('Image must be a valid URL'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be greater than 0'),
  stock: z.number().int().nonnegative('Stock must be at least 0'),
  status: z.nativeEnum(ProductStatus),
  categoryId: z.number().int('Category ID must be an integer'),
});

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { search, categoryId, sort, isAdmin } = req.query;

    const whereClause: any = {
      deletedAt: null, // Always exclude soft-deleted items
    };

    // For public view, only show ACTIVE or OUT_OF_STOCK, hide INACTIVE
    if (isAdmin !== 'true') {
      whereClause.status = {
        in: [ProductStatus.ACTIVE, ProductStatus.OUT_OF_STOCK],
      };
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { description: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      const parsedCatId = parseInt(String(categoryId));
      if (!isNaN(parsedCatId)) {
        whereClause.categoryId = parsedCatId;
      }
    }

    let orderByClause: any = { createdAt: 'desc' };
    if (sort) {
      if (sort === 'price_asc') {
        orderByClause = { price: 'asc' };
      } else if (sort === 'price_desc') {
        orderByClause = { price: 'desc' };
      } else if (sort === 'name_asc') {
        orderByClause = { name: 'asc' };
      } else if (sort === 'name_desc') {
        orderByClause = { name: 'desc' };
      }
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
      orderBy: orderByClause,
    });

    return sendSuccess(res, products);
  } catch (error: any) {
    console.error('Error fetching products:', error);
    return sendError(res, 'Internal server error fetching products');
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid product ID', 400);
    }

    const product = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    // Get related products (in same category, excluding current product, up to 4 items)
    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        status: ProductStatus.ACTIVE,
        deletedAt: null,
      },
      take: 4,
    });

    return sendSuccess(res, { product, related });
  } catch (error: any) {
    console.error('Error fetching product by ID:', error);
    return sendError(res, 'Internal server error fetching product details');
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const validation = productSchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const data = validation.data;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return sendError(res, 'Category does not exist', 400);
    }

    const product = await prisma.product.create({
      data,
      include: { category: true },
    });

    return sendSuccess(res, product, 201);
  } catch (error: any) {
    console.error('Error creating product:', error);
    return sendError(res, 'Internal server error creating product');
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid product ID', 400);
    }

    const validation = productSchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const data = validation.data;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return sendError(res, 'Category does not exist', 400);
    }

    // Verify product exists and isn't soft-deleted
    const existing = await prisma.product.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return sendError(res, 'Product not found', 404);
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });

    return sendSuccess(res, product);
  } catch (error: any) {
    console.error('Error updating product:', error);
    return sendError(res, 'Internal server error updating product');
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid product ID', 400);
    }

    const existing = await prisma.product.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return sendError(res, 'Product not found', 404);
    }

    // Perform soft delete
    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return sendSuccess(res, { message: 'Product soft-deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return sendError(res, 'Internal server error deleting product');
  }
};
