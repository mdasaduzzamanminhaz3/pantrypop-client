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

const AUTH_BASE = isServer ? `${backendOrigin}/api/auth` : '/api/auth';

interface RequestOptions extends RequestInit {
  base?: 'api' | 'auth';
  cookieHeader?: string; // Server Component থেকে cookie পাঠানোর জন্য
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { base = 'api', cookieHeader, headers, ...rest } = options;
  const baseUrl = base === 'auth' ? AUTH_BASE : API_BASE;

  const res = await fetch(`${baseUrl}${endpoint}`, {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
      ...headers,
    },
    ...rest,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}
