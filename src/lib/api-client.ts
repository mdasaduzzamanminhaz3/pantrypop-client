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

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | undefined>;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...rest } = options;
  const url = new URL(
    `${API_BASE}${endpoint}`,
    isServer ? backendOrigin : window.location.origin
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const res = await fetch(url.toString(), {
    ...rest,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }

  return data as T;
}
