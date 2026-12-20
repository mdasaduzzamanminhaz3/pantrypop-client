import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/services';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieHeader = (await cookies()).toString();
  const user = cookieHeader ? await getSession(cookieHeader) : null;

  if (!user) {
    redirect('/login?redirect=/dashboard');
  }

  const reqHeaders = await headers();
  const currentPath =
    reqHeaders.get('x-invoke-path') ||
    reqHeaders.get('next-url') ||
    '';

  const role = (user.role || 'customer').toLowerCase();
  const homeRoute =
    role === 'admin'
      ? '/dashboard/admin'
      : role === 'store_manager' || role === 'manager'
        ? '/dashboard/manager'
        : '/dashboard/customer';

  if (currentPath.startsWith('/dashboard') && !currentPath.startsWith(homeRoute)) {
    redirect(homeRoute);
  }

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
