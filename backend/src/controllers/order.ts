import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { sendSuccess, sendError } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/auth';
import { PaymentMethod, OrderStatus, ProductStatus } from '@prisma/client';

const orderItemSchema = z.object({
  productId: z.number().int(),
  quantity: z.number().int().positive('Quantity must be at least 1'),
});

const createOrderSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string().min(7, 'Phone number must be at least 7 digits'),
  deliveryAddress: z.string().min(10, 'Address must be at least 10 characters'),
  paymentMethod: z.nativeEnum(PaymentMethod),
  orderNotes: z.string().optional(),
  items: z.array(orderItemSchema).min(1, 'Order must contain at least 1 item'),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export const createOrder = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const validation = createOrderSchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const { customerName, customerEmail, customerPhone, deliveryAddress, paymentMethod, orderNotes, items } = validation.data;

    // Start a transaction to ensure database consistency
    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsToCreate = [];

      for (const item of items) {
        const product = await tx.product.findFirst({
          where: { id: item.productId, deletedAt: null },
        });

        if (!product) {
          throw new Error(`Product with ID ${item.productId} not found`);
        }

        if (product.status === ProductStatus.INACTIVE) {
          throw new Error(`Product ${product.name} is currently unavailable`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}`);
        }

        const itemCost = product.price * item.quantity;
        subtotal += itemCost;

        orderItemsToCreate.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });

        // Deduct stock
        const newStock = product.stock - item.quantity;
        const newStatus = newStock === 0 ? ProductStatus.OUT_OF_STOCK : product.status;

        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: newStock,
            status: newStatus,
          },
        });
      }

      // Generate order number
      const orderNumber = `EB-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      // Create the order
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          paymentMethod,
          orderNotes,
          subtotal,
          total: subtotal, // Assuming no tax/shipping for simplicity, or we could add a flat rate
          userId: req.user ? req.user.id : null,
          items: {
            create: orderItemsToCreate,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return order;
    });

    return sendSuccess(res, result, 201);
  } catch (error: any) {
    console.error('Order creation error:', error);
    return sendError(res, error.message || 'Failed to create order', 400);
  }
};

export const getOrders = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isUserAdmin = req.user && req.user.role === 'ADMIN';
    
    let whereClause: any = {};
    
    // If not admin, verify ownership or search parameters
    if (!isUserAdmin) {
      if (req.query.orderNumber) {
        whereClause.orderNumber = String(req.query.orderNumber);
      } else if (req.user) {
        whereClause.userId = req.user.id;
      } else if (req.query.email) {
        whereClause.customerEmail = String(req.query.email);
      } else {
        return sendSuccess(res, []);
      }
    } else {
      if (req.query.orderNumber) {
        whereClause.orderNumber = String(req.query.orderNumber);
      }
    }

    const orders = await prisma.order.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        _count: {
          select: { items: true },
        },
      },
    });


    return sendSuccess(res, orders);
  } catch (error: any) {
    console.error('Error fetching orders:', error);
    return sendError(res, 'Internal server error fetching orders');
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid order ID', 400);
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Authorization check: Admin can access any order. Customer can access their own.
    const isUserAdmin = req.user && req.user.role === 'ADMIN';
    if (!isUserAdmin) {
      if (req.user && order.userId !== req.user.id) {
        return sendError(res, 'Access denied', 403);
      }
    }

    return sendSuccess(res, order);
  } catch (error: any) {
    console.error('Error fetching order by ID:', error);
    return sendError(res, 'Internal server error fetching order details');
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return sendError(res, 'Invalid order ID', 400);
    }

    const validation = updateStatusSchema.safeParse(req.body);
    if (!validation.success) {
      return sendError(res, validation.error.errors[0].message, 400);
    }

    const { status } = validation.data;

    // Fetch existing order to check status transition
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Handle cancellation: return stocks if cancelled
    if (status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED) {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });

          if (product) {
            const newStock = product.stock + item.quantity;
            // If it was OUT_OF_STOCK and stock is now > 0, make it ACTIVE
            const newStatus = product.status === ProductStatus.OUT_OF_STOCK && newStock > 0 
              ? ProductStatus.ACTIVE 
              : product.status;

            await tx.product.update({
              where: { id: product.id },
              data: {
                stock: newStock,
                status: newStatus,
              },
            });
          }
        }
      });
    }

    // Handle reverting cancellation: if moving from CANCELLED to something else (unlikely, but safety measure)
    if (order.status === OrderStatus.CANCELLED && status !== OrderStatus.CANCELLED) {
      // Re-deduct stocks
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });

          if (product) {
            if (product.stock < item.quantity) {
              throw new Error(`Cannot revert cancellation: Insufficient stock for ${product.name}`);
            }
            const newStock = product.stock - item.quantity;
            const newStatus = newStock === 0 ? ProductStatus.OUT_OF_STOCK : product.status;
            
            await tx.product.update({
              where: { id: product.id },
              data: {
                stock: newStock,
                status: newStatus,
              },
            });
          }
        }
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    return sendSuccess(res, updatedOrder);
  } catch (error: any) {
    console.error('Error updating order status:', error);
    return sendError(res, error.message || 'Internal server error updating order status');
  }
};
