import { toast } from 'sonner';

interface RouterLike {
  push: (href: string) => void;
}

interface UserLike {
  role?: string | null;
}

/**
 * Returns `true` if the user is allowed to use the cart (logged-in customer).
 * Otherwise shows a clear English Sonner toast and returns `false`.
 */
export function ensureCustomerForCart(
  user: UserLike | null | undefined,
  router: RouterLike,
  redirectPath: string,
  options?: { redirectGuest?: boolean; delayMs?: number }
): boolean {
  // 1. Not logged in (guest)
  if (!user) {
    const safeRedirect = redirectPath.startsWith('/') ? redirectPath : '/shop';
    const loginHref = `/login?redirect=${encodeURIComponent(safeRedirect)}`;

    toast.warning('Login required', {
      id: 'cart-login-required',
      description: 'Please log in first to add products to your cart.',
      action: {
        label: 'Login',
        onClick: () => router.push(loginHref),
      },
      duration: 3500,
    });

    if (options?.redirectGuest !== false) {
      const delayMs = options?.delayMs ?? 900;
      window.setTimeout(() => {
        router.push(loginHref);
      }, delayMs);
    }

    return false;
  }

  // 2. Logged in, but not a customer (admin / store_manager)
  const role = (user.role || '').toLowerCase();
  if (role !== 'customer') {
    const dashboardHref =
      role === 'admin' ? '/dashboard/admin' : '/dashboard/manager';

    toast.warning('Customer account required', {
      id: 'cart-customer-only',
      description:
        'Only customers can add items to the cart. Store managers and admins cannot place orders.',
      action: {
        label: 'Dashboard',
        onClick: () => router.push(dashboardHref),
      },
      duration: 4000,
    });

    return false;
  }

  return true;
}
