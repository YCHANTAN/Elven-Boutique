import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { sendSuccess, sendError } from '../utils/response';
import { OrderStatus, ProductStatus } from '@prisma/client';

export const getDashboardMetrics = async (req: Request, res: Response) => {
  try {
    // 1. Total Products (excluding soft-deleted)
    const totalProducts = await prisma.product.count({
      where: { deletedAt: null },
    });

    // 2. Total Orders count
    const totalOrders = await prisma.order.count();

    // 3. Pending Orders count
    const pendingOrders = await prisma.order.count({
      where: { status: OrderStatus.PENDING },
    });

    // 4. Completed Orders count
    const completedOrders = await prisma.order.count({
      where: { status: OrderStatus.COMPLETED },
    });

    // 5. Total Customers count (distinct customer emails)
    const distinctEmails = await prisma.order.groupBy({
      by: ['customerEmail'],
    });
    const totalCustomers = distinctEmails.length;

    // 6. Total Sales (sum of totals from all orders NOT CANCELLED)
    const salesAggregate = await prisma.order.aggregate({
      where: {
        status: {
          not: OrderStatus.CANCELLED,
        },
      },
      _sum: {
        total: true,
      },
    });
    const totalSales = salesAggregate._sum.total || 0;

    // 7. Sales Chart data (sales grouped by date for the last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
        status: {
          not: OrderStatus.CANCELLED,
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
    });

    // Aggregate by date (YYYY-MM-DD)
    const salesByDate: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      salesByDate[dateString] = 0;
    }

    recentOrders.forEach((o) => {
      const dateString = o.createdAt.toISOString().split('T')[0];
      if (salesByDate[dateString] !== undefined) {
        salesByDate[dateString] += o.total;
      }
    });

    const salesChart = Object.keys(salesByDate)
      .map((date) => ({
        date,
        sales: parseFloat(salesByDate[date].toFixed(2)),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return sendSuccess(res, {
      totalProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      totalSales: parseFloat(totalSales.toFixed(2)),
      salesChart,
    });
  } catch (error: any) {
    console.error('Error fetching dashboard metrics:', error);
    return sendError(res, 'Internal server error fetching dashboard metrics');
  }
};

export const getCustomersList = async (req: Request, res: Response) => {
  try {
    // We group orders by email to find customers
    const orderGroups = await prisma.order.groupBy({
      by: ['customerEmail'],
      _count: {
        id: true,
      },
      _sum: {
        total: true,
      },
    });

    const customers = [];

    for (const group of orderGroups) {
      // Find latest order for this email to get their name and phone
      const latestOrder = await prisma.order.findFirst({
        where: { customerEmail: group.customerEmail },
        orderBy: { createdAt: 'desc' },
        select: {
          customerName: true,
          customerPhone: true,
        },
      });

      // Check if a registered user exists for this email
      const user = await prisma.user.findUnique({
        where: { email: group.customerEmail },
        select: {
          id: true,
          role: true,
        },
      });

      customers.push({
        email: group.customerEmail,
        name: latestOrder?.customerName || 'Anonymous',
        phone: latestOrder?.customerPhone || 'N/A',
        ordersCount: group._count.id,
        totalPurchases: parseFloat((group._sum.total || 0).toFixed(2)),
        status: user ? 'Active (Registered)' : 'Guest',
      });
    }

    // Sort customers by purchases descending
    customers.sort((a, b) => b.totalPurchases - a.totalPurchases);

    return sendSuccess(res, customers);
  } catch (error: any) {
    console.error('Error fetching customers list:', error);
    return sendError(res, 'Internal server error fetching customers list');
  }
};
