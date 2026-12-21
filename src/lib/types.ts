export type UserRole = 'customer' | 'store_manager' | 'admin';

export interface AddToCartResult {
  ok: boolean;
  message?: string;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  image?: string;
  storeName?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  isActive?: boolean;
}

export interface RecentOrderItem {
  _id: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt?: string;
}

export interface CustomerOverviewData {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  recentOrders: RecentOrderItem[];
}

export interface ManagerOverviewData {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

export interface AdminOverviewData {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

export interface AdminTransactionItem {
  _id?: string;
  id?: string;
  orderId?: string;
  orderNumber?: string;
  transactionId?: string;
  customerName?: string;
  customerEmail?: string;
  storeName?: string;
  paymentMethod?: string;
  paymentStatus: string;
  orderStatus?: string;
  amount: number;
  createdAt?: string;
}

export interface StoreManagerItem {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  storeName?: string;
  isActive: boolean;
  createdAt?: string;
}
