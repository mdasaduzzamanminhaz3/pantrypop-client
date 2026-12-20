export type UserRole = 'customer' | 'store_manager' | 'admin';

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
  isActive?: boolean;
}
