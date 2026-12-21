import { apiRequest } from './api';
import { AuthUser, Product, StoreManagerItem } from './types';
import {
  AdminOverviewData,
  AdminTransactionItem,
  CustomerOverviewData,
  ManagerOverviewData,
} from './types';

// ---------- Auth ----------
export async function getSession(cookieHeader?: string): Promise<AuthUser | null> {
  try {
    const data = await apiRequest<{ user?: AuthUser }>('/get-session', {
      base: 'auth',
      cookieHeader,
    });
    return data?.user ?? null;
  } catch {
    return null;
  }
}

export async function signOut() {
  return apiRequest('/sign-out', {
    base: 'auth',
    method: 'POST',
  });
}

// ---------- Products ----------
export async function getProducts(params?: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sort?: string;
}): Promise<Product[]> {
  try {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);

    const qs = query.toString();
    const res = await apiRequest<{ data?: Product[] }>(
      `/products${qs ? `?${qs}` : ''}`
    );
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await apiRequest<{ data?: Product } | Product>(`/products/${id}`);
    const raw = (res as { data?: Product })?.data ?? (res as Product) ?? null;
    if (!raw) return null;

    const images = Array.isArray((raw as any).images)
      ? (raw as any).images.filter(
          (u: unknown): u is string => typeof u === 'string' && u.trim().length > 0
        )
      : [];

    return {
      ...raw,
      image: raw.image || images[0] || '',
      images,
    } as Product;
  } catch {
    return null;
  }
}
export async function getRelatedProducts(
  category?: string,
  excludeId?: string
): Promise<Product[]> {
  const list = await getProducts({ category, limit: 8 });
  return list.filter((item) => item._id !== excludeId).slice(0, 4);
}
// ---------- Orders & Dashboard Data ----------
export interface Order {
  _id: string;
  orderNumber?: string;
  totalAmount: number;
  status: string;
  paymentMethod?: string;
  createdAt?: string;
  items?: Array<{
    name?: string;
    quantity: number;
    price: number;
  }>;
}

export async function getMyOrders(cookieHeader?: string): Promise<Order[]> {
  try {
    const res = await apiRequest<{ data?: Order[] } | Order[]>('/orders/my-orders', {
      cookieHeader,
    });
    if (Array.isArray(res)) return res;
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function getAllOrders(cookieHeader?: string): Promise<Order[]> {
  try {
    const res = await apiRequest<{ data?: Order[] } | Order[]>('/orders', {
      cookieHeader,
    });
    if (Array.isArray(res)) return res;
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function getDashboardStats<T>(
  endpoint: string,
  cookieHeader?: string
): Promise<T | null> {
  try {
    const res = await apiRequest<{ data?: T } | T>(endpoint, { cookieHeader });
    return (res as { data?: T })?.data ?? (res as T) ?? null;
  } catch {
    return null;
  }
}

export async function getCustomerOverview(
  cookieHeader?: string
): Promise<CustomerOverviewData | null> {
  try {
    const res = await apiRequest<{ data?: CustomerOverviewData }>(
      '/dashboard/customer/overview',
      { cookieHeader }
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
}

export async function getManagerOverview(
  cookieHeader?: string
): Promise<ManagerOverviewData | null> {
  try {
    const res = await apiRequest<{ data?: ManagerOverviewData }>(
      '/dashboard/manager/overview',
      { cookieHeader }
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
}

export async function getAdminOverview(
  cookieHeader?: string
): Promise<AdminOverviewData | null> {
  try {
    const res = await apiRequest<{ data?: AdminOverviewData }>(
      '/dashboard/admin/overview',
      { cookieHeader }
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
}

// export async function getAdminTransactions(
//   paymentStatus?: string
// ): Promise<AdminTransactionItem[]> {
//   try {
//     const query =
//       paymentStatus && paymentStatus !== 'all'
//         ? `?paymentStatus=${encodeURIComponent(paymentStatus)}`
//         : '';

//     const res = await apiRequest<
//       | { data?: AdminTransactionItem[] | { transactions?: AdminTransactionItem[] } }
//       | AdminTransactionItem[]
//     >(`/dashboard/admin/transactions${query}`);

//     if (Array.isArray(res)) return res;
//     if (Array.isArray(res?.data)) return res.data;
//     if (res?.data && Array.isArray(res.data.transactions)) {
//       return res.data.transactions;
//     }
//     return [];
//   } catch {
//     return [];
//   }
// }


export async function getStoreManagers(): Promise<StoreManagerItem[]> {
  try {
    const res = await apiRequest<
      { data?: StoreManagerItem[] } | StoreManagerItem[]
    >('/users/store-managers');
    if (Array.isArray(res)) return res;
    return Array.isArray(res?.data) ? res.data : [];
  } catch {
    return [];
  }
}

export async function toggleStoreManagerStatus(
  managerId: string,
  isActive: boolean
): Promise<StoreManagerItem | null> {
  const res = await apiRequest<{ data?: StoreManagerItem }>(
    `/users/${managerId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }
  );
  return res?.data ?? null;
}


export interface TransactionsPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface AdminTransactionsResponse {
  transactions: AdminTransactionItem[];
  pagination: TransactionsPaginationMeta;
  summary?: { totalVolume?: number };
}

export async function getAdminTransactions(params: {
  paymentStatus?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<AdminTransactionsResponse> {
  const query = new URLSearchParams();
  if (params.paymentStatus && params.paymentStatus !== 'all') {
    query.set('paymentStatus', params.paymentStatus);
  }
  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 10));

  const res = await apiRequest<{
    data?: AdminTransactionItem[];
    pagination?: TransactionsPaginationMeta;
    summary?: { totalVolume?: number };
  }>(`/dashboard/admin/transactions?${query.toString()}`);

  const transactions = Array.isArray(res?.data) ? res.data : [];
  const pagination: TransactionsPaginationMeta = res?.pagination ?? {
    page: params.page ?? 1,
    limit: params.limit ?? 10,
    total: transactions.length,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  };

  return { transactions, pagination, summary: res?.summary };
}
