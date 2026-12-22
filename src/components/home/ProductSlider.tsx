'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '@/lib/types';
import { ProductCard } from '@/components/products/ProductCard';

interface ProductSliderProps {
  products: Product[];
  label: string;
  onAddToCart?: (product: Product) => void | Promise<void>;
}

/**
 * Horizontal product slider: swipe on mobile, arrow buttons on larger
 * screens. Card width adapts per breakpoint (about 1.4 cards on phones so
 * the next card peeks in, 2 on small screens, 4 on desktop) and every
 * card stretches to the same height.
 */
export function ProductSlider({ products, label, onAddToCart }: ProductSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, products.length]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const arrowClass =
    'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-green-100 bg-white text-green-700 shadow-md transition hover:bg-green-600 hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:flex';

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={updateArrows}
        role="region"
        aria-label={label}
        className="-mx-1 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth px-1 pb-4 pt-2 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product._id}
            className="flex w-[min(72vw,260px)] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] [&>*]:w-full"
          >
            <ProductCard product={product} onAddToCart={onAddToCart} />
          </div>
        ))}
      </div>

      <button
        type="button"
        aria-label={`Previous ${label}`}
        disabled={!canPrev}
        onClick={() => scrollByPage(-1)}
        className={`${arrowClass} -left-3 lg:-left-5`}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label={`Next ${label}`}
        disabled={!canNext}
        onClick={() => scrollByPage(1)}
        className={`${arrowClass} -right-3 lg:-right-5`}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
