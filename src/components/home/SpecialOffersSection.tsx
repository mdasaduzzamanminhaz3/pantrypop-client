import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Product } from '@/lib/types';
import { ProductSlider } from '@/components/home/ProductSlider';

interface SpecialOffersSectionProps {
  products: Product[];
}

export function SpecialOffersSection({ products }: SpecialOffersSectionProps) {
  const discounted = products.filter(
    (p) =>
      typeof p.discountPrice === 'number' &&
      p.discountPrice > 0 &&
      p.discountPrice < p.price
  );

  if (discounted.length === 0) return null;

  return (
    <section className="px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-green-100 bg-green-50/70 px-4 py-6 shadow-[0_8px_30px_rgba(22,163,74,0.06)] sm:px-8 sm:py-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Limited Savings
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Special Offers
            </h2>
          </div>

          <Link
            href="/shop?sort=price"
            className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 transition hover:border-green-600 hover:bg-green-600 hover:text-white"
          >
            More deals
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ProductSlider products={discounted} label="Special Offers" />
      </div>
    </section>
  );
}
