import { apiRequest } from './api';
import { AuthUser, Product } from './types';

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
    return (res as { data?: Product })?.data ?? (res as Product) ?? null;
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
