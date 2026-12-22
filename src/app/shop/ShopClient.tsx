'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Product } from '@/lib/types';
import { PRODUCT_CATEGORIES } from '@/lib/constants';
import { ProductCard } from '@/components/products/ProductCard';
import { useApp } from '@/context/AppContext';
import { apiRequest } from '@/lib/api';

const ITEMS_PER_PAGE = 8;

interface ShopClientProps {
  initialProducts: Product[];
}

interface ProductsApiResponse {
  data?: Product[] | { products?: Product[]; meta?: { totalPages?: number; total?: number } };
  products?: Product[];
  meta?: { totalPages?: number; total?: number };
}

export function ShopClient({ initialProducts }: ShopClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, addToCart } = useApp();

  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialProducts.length / ITEMS_PER_PAGE))
  );
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Backend categories + shared constants merge (no duplicates)
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of PRODUCT_CATEGORIES) {
      map.set(cat.toLowerCase(), cat);
    }
    for (const p of initialProducts) {
      if (p.category?.trim()) {
        const key = p.category.trim().toLowerCase();
        if (!map.has(key)) map.set(key, p.category.trim());
      }
    }
    return ['All', ...Array.from(map.values())];
  }, [initialProducts]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    const q = searchParams.get('search') || '';
    setSearchQuery(q);
    setDebouncedSearch(q);
    setSortBy(searchParams.get('sort') || 'newest');
    setCurrentPage(1);
  }, [searchParams]);

  const updateUrl = useCallback(
    (cat: string, search: string, sort: string) => {
      const params = new URLSearchParams();
      if (cat && cat !== 'All') params.set('category', cat);
      if (search.trim()) params.set('search', search.trim());
      if (sort && sort !== 'newest') params.set('sort', sort);
      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
    },
    [pathname, router]
  );

  const fetchFromBackend = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(ITEMS_PER_PAGE),
    });

    if (selectedCategory !== 'All') {
      params.set('category', selectedCategory);
    }
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }
    if (sortBy && sortBy !== 'newest') {
      // Backend sortMap expects price_asc / price_desc
      const backendSort =
        sortBy === 'price-asc'
          ? 'price_asc'
          : sortBy === 'price-desc'
            ? 'price_desc'
            : sortBy;
      params.set('sort', backendSort);
    }

    setLoadingProducts(true);
    try {
      const res = await apiRequest<ProductsApiResponse>(
        `/products?${params.toString()}`
      );
      const list = Array.isArray(res?.data)
        ? res.data
        : res?.data && 'products' in res.data && Array.isArray(res.data.products)
          ? res.data.products
          : Array.isArray(res?.products)
            ? res.products
            : [];

      const meta =
        (res?.data && 'meta' in res.data ? res.data.meta : undefined) ||
        res?.meta;

      setProducts(list);
      setTotalPages(Math.max(1, meta?.totalPages ?? 1));
    } catch {
      // Fallback to local filtering if backend query fails
      let list = [...initialProducts];
      if (selectedCategory !== 'All') {
        list = list.filter(
          (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
        );
      }
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.storeName || '').toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
      }
      setTotalPages(Math.max(1, Math.ceil(list.length / ITEMS_PER_PAGE)));
      setProducts(
        list.slice(
          (currentPage - 1) * ITEMS_PER_PAGE,
          currentPage * ITEMS_PER_PAGE
        )
      );
    } finally {
      setLoadingProducts(false);
    }
  }, [currentPage, selectedCategory, debouncedSearch, sortBy, initialProducts]);

  useEffect(() => {
    void fetchFromBackend();
  }, [fetchFromBackend]);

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
    setDebouncedSearch('');
    setSortBy('newest');
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-5">
        <div className="overflow-hidden rounded-3xl bg-green-50/75 px-4 py-5 shadow-[0_8px_30px_rgba(22,163,74,0.06)] sm:px-8 sm:py-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-green-700 shadow-2xs">
                Fresh Catalog
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore All Products
              </h1>
              <p className="text-sm text-slate-600">
                {selectedCategory === 'All'
                  ? 'Showing fresh items from verified local stores.'
                  : `Filtered by ${selectedCategory}.`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search products or stores..."
                  className="w-full rounded-full bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 shadow-[0_4px_16px_rgba(22,163,74,0.05)] outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-green-500/40 sm:w-72"
                />
              </div>

              <div className="relative flex shrink-0 items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-4 w-4 text-green-600" />
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-[8.5rem] appearance-none truncate rounded-full bg-white py-2.5 pl-10 pr-7 text-sm font-medium text-slate-700 shadow-[0_4px_16px_rgba(22,163,74,0.05)] outline-none focus:ring-2 focus:ring-green-500/40 sm:w-auto"
                >
                  <option value="newest">Sort: Default</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="-mx-4 mt-4 flex snap-x gap-2 overflow-x-auto scroll-smooth px-4 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => {
              const isActive =
                selectedCategory.toLowerCase() === category.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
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

        {loadingProducts ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse sm:h-72 rounded-3xl bg-green-50/70 ring-1 ring-green-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-green-50/40 px-6 py-10 text-center shadow-[0_6px_24px_rgba(22,163,74,0.04)]">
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
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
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
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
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
