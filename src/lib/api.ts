const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

const AUTH_BASE =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8000/api/auth';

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
