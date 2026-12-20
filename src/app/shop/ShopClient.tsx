'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Product } from '@/lib/types';
import { ProductCard } from '@/components/products/ProductCard';
import { useApp } from '@/context/AppContext';

const CATEGORIES = [
  'All',
  'Fruits',
  'Vegetables',
  'Dairy & Eggs',
  'Grains & Rice',
  'Grocery',
];

const ITEMS_PER_PAGE = 8;

interface ShopClientProps {
  initialProducts: Product[];
}

export function ShopClient({ initialProducts }: ShopClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, addToCart } = useApp();

  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(1);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchQuery(searchParams.get('search') || '');
    setSortBy(searchParams.get('sort') || 'newest');
    setCurrentPage(1);
  }, [searchParams]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 2500);
  };

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      const currentQuery = searchParams.toString();
      const target = `${pathname}${currentQuery ? `?${currentQuery}` : ''}`;
      router.push(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }

    try {
      setAddingId(product._id);
      const ok = await addToCart(product._id, 1);
      if (ok) {
        showToast('success', `${product.name} added to cart`);
      } else {
        showToast('error', 'Could not add item to cart (check stock or login)');
      }
    } finally {
      setAddingId(null);
    }
  };

  const updateUrl = (cat: string, search: string, sort: string) => {
    const params = new URLSearchParams();
    if (cat && cat !== 'All') params.set('category', cat);
    if (search.trim()) params.set('search', search.trim());
    if (sort && sort !== 'newest') params.set('sort', sort);
    const qs = params.toString();
    router.replace(`/shop${qs ? `?${qs}` : ''}`, { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.storeName || '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    const getEffectivePrice = (p: Product) =>
      typeof p.discountPrice === 'number' &&
      p.discountPrice > 0 &&
      p.discountPrice < p.price
        ? p.discountPrice
        : p.price;

    if (sortBy === 'price' || sortBy === 'price-asc') {
      list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }

    return list;
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    updateUrl(cat, searchQuery, sortBy);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    updateUrl(selectedCategory, value, sortBy);
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    setCurrentPage(1);
    updateUrl(selectedCategory, searchQuery, value);
  };

  const handleReset = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('newest');
    setCurrentPage(1);
    router.replace('/shop', { scroll: false });
  };

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-3xl bg-green-50/75 px-6 py-8 shadow-[0_8px_30px_rgba(22,163,74,0.06)] sm:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-green-700 shadow-2xs">
                Fresh Catalog
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore All Products
              </h1>
              <p className="text-sm text-slate-600">
                Showing {filteredProducts.length} fresh item
                {filteredProducts.length === 1 ? '' : 's'} from verified local
                stores.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search products or stores..."
                  className="w-full rounded-full bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-[0_4px_16px_rgba(22,163,74,0.05)] outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-green-500/40 sm:w-64"
                />
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-4 w-4 text-green-600" />
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="appearance-none rounded-full bg-white py-2.5 pl-10 pr-8 text-sm font-medium text-slate-700 shadow-[0_4px_16px_rgba(22,163,74,0.05)] outline-none focus:ring-2 focus:ring-green-500/40"
                >
                  <option value="newest">Sort: Default</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const isActive =
                selectedCategory.toLowerCase() === category.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 shadow-2xs hover:bg-green-100/70 hover:text-green-700'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {paginatedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-green-50/40 px-6 py-16 text-center shadow-[0_6px_24px_rgba(22,163,74,0.04)]">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-green-600 shadow-xs">
              <ShoppingBag className="h-6 w-6" />
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              No matching products found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Try changing your search keyword or resetting the category filter.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {paginatedProducts.map((product) => (
              <div
                key={product._id}
                className={addingId === product._id ? 'opacity-70' : ''}
              >
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_4px_16px_rgba(22,163,74,0.06)] transition hover:text-green-700 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`h-10 min-w-10 rounded-full px-3 text-sm font-semibold transition ${
                  currentPage === page
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 shadow-[0_4px_16px_rgba(22,163,74,0.06)] hover:text-green-700'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_4px_16px_rgba(22,163,74,0.06)] transition hover:text-green-700 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}