import { Product } from '@/lib/types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json ?? null;
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  category?: string,
  excludeId?: string
): Promise<Product[]> {
  try {
    const query = category
      ? `category=${encodeURIComponent(category)}&limit=8`
      : 'limit=8';
    const res = await fetch(`${API_BASE}/products?${query}`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list: Product[] = Array.isArray(json?.data) ? json.data : [];
    return list.filter((item) => item._id !== excludeId).slice(0, 4);
  } catch {
    return [];
  }
}
