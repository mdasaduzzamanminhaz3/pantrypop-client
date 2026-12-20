'use client';

import Link from 'next/link';
import { ShoppingCart, Package, Store } from 'lucide-react';
import { Product } from '@/lib/types';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;
  const inStock = product.stock > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_6px_24px_rgba(22,163,74,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(22,163,74,0.12)]">
      {/* Image Area (No Border, Clean Full Bleed) */}
      <Link
        href={`/shop/${product._id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-green-50/60"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-green-300">
            <Package className="h-11 w-11" />
          </div>
        )}

        {/* Top-left Discount Badge */}
        {hasDiscount && (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {/* Top-right Availability Badge */}
        <span
          className={`absolute right-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${
            inStock
              ? 'bg-white/90 text-green-700'
              : 'bg-slate-900/80 text-white'
          }`}
        >
          {inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </Link>

      {/* Content Area */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          {/* Category & Unit */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-green-50 px-2.5 py-1 font-medium text-green-700">
              {product.category}
            </span>
            <span className="font-medium text-slate-500">{product.unit}</span>
          </div>

          {/* Product Name */}
          <Link href={`/shop/${product._id}`} className="block pt-0.5">
            <h3 className="line-clamp-1 text-base font-semibold text-slate-900 transition group-hover:text-green-700">
              {product.name}
            </h3>
          </Link>

          {/* Store Name */}
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Store className="h-3.5 w-3.5 shrink-0 text-green-600" />
            <span className="line-clamp-1">
              {product.storeName || 'Pantrypop Store'}
            </span>
          </p>
        </div>

        {/* Price & Add to Cart */}
        <div className="mt-5 flex items-center justify-between gap-3 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-green-700">
              ৳{effectivePrice}
            </span>
            {hasDiscount && (
              <span className="text-xs font-medium text-slate-400 line-through">
                ৳{product.price}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => onAddToCart?.(product)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {inStock ? 'Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  );
}
