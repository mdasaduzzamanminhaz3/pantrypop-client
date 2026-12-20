import { Suspense } from 'react';
import { getProducts } from '@/lib/services';
import { ShopClient } from './ShopClient';

export default async function ShopPage() {
  const products = await getProducts({ page: 1, limit: 100 });

  return (
    <main className="min-h-screen bg-white">
      <Suspense
        fallback={
          <div className="px-4 py-16 text-center text-sm text-slate-500">
            Loading products...
          </div>
        }
      >
        <ShopClient initialProducts={products} />
      </Suspense>
    </main>
  );
}
