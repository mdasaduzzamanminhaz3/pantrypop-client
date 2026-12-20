import { cookies } from 'next/headers';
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

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
