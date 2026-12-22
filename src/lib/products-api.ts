import { Product } from '@/lib/types';

// Browser requests go through the same-origin Next.js proxy (/api/* ->
// backend) so auth cookies stay first-party on the frontend domain; that
// is the state_mismatch fix and must not be reverted. Server Components,
// however, run in Node where a relative fetch URL is invalid, so on the
// server use the absolute backend origin exactly as before (the session
// cookie is forwarded explicitly via cookieHeader where needed).
const backendOrigin =
  process.env.BACKEND_ORIGIN ||
  (process.env.NODE_ENV === 'production'
    ? 'https://pantrypop-server.vercel.app'
    : 'http://localhost:8000');
const isServer = typeof window === 'undefined';
const API_BASE = isServer ? `${backendOrigin}/api/v1` : '/api/v1';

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
