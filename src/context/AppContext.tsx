'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AddToCartResult, AuthUser } from '@/lib/types';
import { apiRequest } from '@/lib/api';

interface AppContextType {
  user: AuthUser | null;
  authLoading: boolean;
  cartCount: number;
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<AddToCartResult>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const refreshCart = useCallback(async () => {
    try {
      const res = await apiRequest<{ data?: { totalItems?: number } }>('/cart');
      setCartCount(res?.data?.totalItems ?? 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      setAuthLoading(true);
      const res = await apiRequest<{ data?: AuthUser }>('/users/me');
      const currentUser = res?.data ?? null;
      setUser(currentUser);
      if (currentUser) {
        await refreshCart();
      } else {
        setCartCount(0);
      }
    } catch {
      setUser(null);
      setCartCount(0);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshCart]);

  const addToCart = async (
    productId: string,
    quantity = 1
  ): Promise<AddToCartResult> => {
    try {
      const res = await apiRequest<{
        message?: string;
        data?: { totalItems?: number };
        totalItems?: number;
      }>('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
      });

      const nextCount = res?.data?.totalItems ?? res?.totalItems;
      if (typeof nextCount === 'number') {
        setCartCount(nextCount);
      } else {
        await refreshCart();
      }

      return { ok: true, message: res?.message || 'Added to cart' };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add to cart';
      return { ok: false, message };
    }
  };

  const logout = async () => {
    try {
      await apiRequest('/sign-out', { base: 'auth', method: 'POST' });
    } finally {
      setUser(null);
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        cartCount,
        refreshAuth,
        refreshCart,
        addToCart,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
