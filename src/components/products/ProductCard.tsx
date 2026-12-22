'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingCart, Package, Store, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { ensureCustomerForCart } from '@/lib/cart-auth-toast';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void | Promise<void>;
  isAdding?: boolean;
}

export function ProductCard({
  product,
  onAddToCart,
  isAdding = false,
}: ProductCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, addToCart } = useApp();

  const price = Number(product.price ?? 0);
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < price;

  const effectivePrice = hasDiscount ? product.discountPrice! : price;
  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - effectivePrice) / price) * 100)
      : 0;

  const inStock = (product.stock ?? 0) > 0;
  const buttonDisabled = !inStock || isAdding;

  const handleClick = async () => {
    if (!inStock || isAdding) return;

    if (onAddToCart) {
      await onAddToCart(product);
      return;
    }

    // Standalone fallback if used outside ShopClient
    if (!ensureCustomerForCart(user, router, pathname || '/shop')) {
      return;
    }

    const res = await addToCart(product._id, 1);
    if (res.ok) {
      toast.success('Added to cart', {
        description: `${product.name} has been added to your cart.`,
      });
    } else {
      toast.error('Could not add to cart', {
        description: res.message || 'Please check product stock or try again.',
      });
    }
  };

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_6px_24px_rgba(22,163,74,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(22,163,74,0.12)] ${
        isAdding ? 'opacity-80' : ''
      }`}
    >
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
          <span className="absolute left-2.5 top-2.5 rounded-full bg-green-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm sm:left-3.5 sm:top-3.5 sm:px-3 sm:text-xs">
            {discountPercent}% OFF
          </span>
        )}

        {/* Top-right Availability Badge */}
        <span
          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm sm:right-3.5 sm:top-3.5 sm:px-3 sm:text-xs ${
            inStock
              ? 'bg-white/90 text-green-700'
              : 'bg-slate-900/80 text-white'
          }`}
        >
          {inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </Link>

      {/* Content Area */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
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

        {/* Price */}
        <div className="mt-3 flex items-baseline gap-2 pt-2 sm:mt-5 sm:pt-3">
          <span className="text-base font-bold tracking-tight text-green-700 sm:text-xl">
            ৳{effectivePrice}
          </span>
          {hasDiscount && (
            <span className="text-xs font-medium text-slate-400 line-through">
              ৳{price}
            </span>
          )}
        </div>

        {/* View Details & Add to Cart */}
        <div className="mt-2.5 flex items-center gap-2">
          <Link
            href={`/shop/${product._id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-green-600 px-2 py-2 text-[11px] font-semibold text-green-700 transition hover:bg-green-50 sm:px-3 sm:text-xs"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            View Details
          </Link>

          <button
            type="button"
            disabled={buttonDisabled}
            onClick={handleClick}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-green-600 px-2 py-2 text-[11px] font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:px-3 sm:text-xs"
          >
            {isAdding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShoppingCart className="h-3.5 w-3.5" />
            )}
            {!inStock ? (
              'Unavailable'
            ) : isAdding ? (
              'Adding...'
            ) : (
              <>
                <span className="sm:hidden">Add</span>
                <span className="hidden sm:inline">Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
