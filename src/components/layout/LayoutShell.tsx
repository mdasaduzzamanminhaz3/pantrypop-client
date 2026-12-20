'use client';

import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, cartCount, logout } = useApp();

  const isDashboard = pathname?.startsWith('/dashboard');

  if (isDashboard) {
    return <div className="min-h-screen w-full">{children}</div>;
  }

  return (
    <>
      <Navbar
        user={user}
        cartCount={cartCount}
        onLogoutSuccess={() => {
          void logout();
        }}
      />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
