export type Role = 'ADMIN' | 'CUSTOMER';

export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'E_WALLET' | 'BANK_TRANSFER';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'SHIPPED' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: number;
  name: string;
  image: string;
  description: string;
  price: number;
  stock: number;
  status: ProductStatus;
  categoryId: number;
  category?: {
    id: number;
    name: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  product: {
    id: number;
    name: string;
    image: string;
  };
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  orderNotes?: string;
  subtotal: number;
  total: number;
  userId?: number;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  _count?: {
    items: number;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardMetrics {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalCustomers: number;
  totalSales: number;
  salesChart: {
    date: string;
    sales: number;
  }[];
}

export interface CustomerProfile {
  email: string;
  name: string;
  phone: string;
  ordersCount: number;
  totalPurchases: number;
  status: string;
}

export * from './toast';

