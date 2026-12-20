import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/services';

export default async function DashboardIndexPage() {
  const cookieHeader = (await cookies()).toString();
  const user = cookieHeader ? await getSession(cookieHeader) : null;

  if (!user) {
    redirect('/login?redirect=/dashboard');
  }

  const role = (user.role || 'customer').toLowerCase();

  if (role === 'admin') {
    redirect('/dashboard/admin');
  }
  if (role === 'manager') {
    redirect('/dashboard/manager');
  }
  redirect('/dashboard/customer');
}
