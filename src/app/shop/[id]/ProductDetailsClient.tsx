'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  ShieldCheck,
  Truck,
  Package,
  Sparkles,
} from 'lucide-react';
import { AuthUser, Product } from '@/lib/types';
import { ProductCard } from '@/components/products/ProductCard';
import { useApp } from '@/context/AppContext';

interface ProductDetailsClientProps {
  product: Product & { images?: string[] };
  relatedProducts: Product[];
  user: AuthUser | null;
  onAddToCart?: (product: Product, quantity: number) => Promise<void> | void;
}

export function ProductDetailsClient({
  product,
  relatedProducts,
  user,
  onAddToCart,
}: ProductDetailsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user: contextUser, addToCart } = useApp();

  const activeUser = contextUser ?? user;

  const galleryImages = useMemo(() => {
    const rawList = [
      ...(product.image ? [product.image] : []),
      ...(Array.isArray(product.images) ? product.images : []),
    ];

    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const url of rawList) {
      const trimmed = typeof url === 'string' ? url.trim() : '';
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        cleaned.push(trimmed);
      }
    }
    return cleaned;
  }, [product.images, product.image]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState<'cart' | 'buy' | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);
  }, [product._id]);

  const activeImage = galleryImages[activeImageIndex] || galleryImages[0] || '';

  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;
  const inStock = product.stock > 0;
  const maxQty = Math.max(1, product.stock);

  const requireAuthOrRun = async (
    mode: 'cart' | 'buy',
    action: () => Promise<void> | void
  ) => {
    if (!activeUser) {
      const target = encodeURIComponent(pathname || `/shop/${product._id}`);
      router.push(`/login?redirect=${target}`);
      return;
    }

    try {
      setSubmitting(mode);
      setFeedback(null);
      await action();

      if (mode === 'cart') {
        setFeedback({
          type: 'success',
          text: `${quantity} × ${product.name} added to your cart.`,
        });
      } else {
        router.push(
          `/checkout?productId=${encodeURIComponent(product._id)}&qty=${quantity}`
        );
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Could not update your cart.',
      });
    } finally {
      setSubmitting(null);
    }
  };

  const handleAdd = () =>
    requireAuthOrRun('cart', async () => {
      if (onAddToCart) {
        await onAddToCart(product, quantity);
        return;
      }
      const ok = await addToCart(product._id, quantity);
      if (!ok) {
        throw new Error('Could not add item to cart (check stock or login).');
      }
    });

  const handleBuyNow = () =>
    requireAuthOrRun('buy', async () => {
      if (onAddToCart) {
        await onAddToCart(product, quantity);
        return;
      }
      const ok = await addToCart(product._id, quantity);
      if (!ok) {
        throw new Error('Could not add item to cart (check stock or login).');
      }
    });

  const handleRelatedAddToCart = async (item: Product) => {
    if (!activeUser) {
      router.push(`/login?redirect=${encodeURIComponent(`/shop/${item._id}`)}`);
      return;
    }

    try {
      setSubmitting('cart');
      setFeedback(null);
      const ok = await addToCart(item._id, 1);
      if (!ok) {
        throw new Error('Could not add related product to cart.');
      }
      setFeedback({
        type: 'success',
        text: `1 × ${item.name} added to your cart.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to add to cart.',
      });
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-12">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_4px_18px_rgba(22,163,74,0.06)] transition hover:text-green-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-green-700">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-green-700"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="line-clamp-1 font-medium text-slate-800">
              {product.name}
            </span>
          </div>
        </div>

        {/* Main Showcase Card */}
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-[0_10px_36px_rgba(22,163,74,0.07)] lg:grid-cols-12">
          {/* Image Column: Top Main Image + Bottom Thumbnails */}
          <div className="flex flex-col bg-green-50/50 p-4 sm:p-5 lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-green-50">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={`${product.name} - photo ${activeImageIndex + 1}`}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-green-300">
                  <Package className="h-16 w-16" />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute left-3.5 top-3.5 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  {discountPercent}% OFF
                </span>
              )}

              <span
                className={`absolute right-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${
                  inStock
                    ? 'bg-white/95 text-green-700'
                    : 'bg-slate-900/80 text-white'
                }`}
              >
                {inStock ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>

              {galleryImages.length > 0 && (
                <span className="absolute bottom-3 right-3.5 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-medium text-white">
                  {activeImageIndex + 1} / {galleryImages.length}
                </span>
              )}
            </div>

            {/* Bottom Thumbnails */}
            {galleryImages.length > 0 && (
              <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((url, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`Show image ${idx + 1}`}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        isActive
                          ? 'border-green-600 ring-2 ring-green-200'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-green-50 px-3.5 py-1 text-xs font-semibold text-green-700">
                  {product.category}
                </span>
                <span className="rounded-full bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-600">
                  Unit: {product.unit}
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {product.name}
                </h1>
                <p className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Store className="h-4 w-4" />
                  </span>
                  Sold by{' '}
                  <span className="font-semibold text-slate-900">
                    {product.storeName || 'Pantrypop Store'}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-baseline gap-3 rounded-2xl bg-green-50/70 px-5 py-4">
                <span className="text-3xl font-bold tracking-tight text-green-700">
                  ৳{effectivePrice}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-slate-400 line-through">
                      ৳{product.price}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-green-700 shadow-2xs">
                      <Sparkles className="h-3 w-3" />
                      Save ৳{product.price - effectivePrice}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {product.description ||
                  'Freshly sourced grocery item curated for everyday households with verified weight and quality checks.'}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-full bg-green-50 p-1">
                    <button
                      type="button"
                      disabled={!inStock || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-2xs transition hover:text-green-700 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-12 text-center text-sm font-semibold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={!inStock || quantity >= maxQty}
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-2xs transition hover:text-green-700 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="text-sm text-slate-500">
                    Subtotal:{' '}
                    <strong className="text-slate-900">
                      ৳{effectivePrice * quantity}
                    </strong>
                  </span>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={!inStock || submitting !== null}
                    onClick={handleAdd}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {submitting === 'cart'
                      ? 'Adding...'
                      : inStock
                        ? 'Add to Cart'
                        : 'Out of Stock'}
                  </button>

                  <button
                    type="button"
                    disabled={!inStock || submitting !== null}
                    onClick={handleBuyNow}
                    className="inline-flex items-center justify-center rounded-full bg-green-50 px-6 py-3.5 text-sm font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting === 'buy' ? 'Redirecting...' : 'Buy Now'}
                  </button>
                </div>

                {feedback && (
                  <p
                    className={`rounded-2xl px-4 py-2.5 text-sm font-medium ${
                      feedback.type === 'success'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 pt-6">
              <div className="flex items-center gap-3 rounded-2xl bg-green-50/50 p-3.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-green-600" />
                <span className="text-xs font-medium text-slate-700">
                  Quality & weight verified
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-green-50/50 p-3.5">
                <Truck className="h-5 w-5 shrink-0 text-green-600" />
                <span className="text-xs font-medium text-slate-700">
                  Free delivery over ৳1,000
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-4">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  More Like This
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Related Products
                </h2>
              </div>
              <Link
                href={`/shop?category=${encodeURIComponent(product.category)}`}
                className="text-sm font-semibold text-green-600 transition hover:text-green-700 hover:underline"
              >
                See all
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item._id}
                  product={item}
                  onAddToCart={handleRelatedAddToCart}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}