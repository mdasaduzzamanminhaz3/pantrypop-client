'use client';

import { useApp } from '@/context/AppContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { user, cartCount, logout } = useApp();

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