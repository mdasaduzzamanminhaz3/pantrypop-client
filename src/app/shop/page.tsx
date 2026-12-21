import { Suspense } from 'react';
import { getProducts } from '@/lib/services';
import { ShopClient } from './ShopClient';
import { ShopSkeleton } from '@/components/shop/ShopSkeleton';

export default async function ShopPage() {
  const products = await getProducts({ page: 1, limit: 100 });

  return (
    <main className="min-h-screen bg-white">
      <Suspense fallback={<ShopSkeleton />}>
        <ShopClient initialProducts={products} />
      </Suspense>
    </main>
  );
}
