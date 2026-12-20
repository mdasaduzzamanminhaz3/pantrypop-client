'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';

interface StoreRef {
  _id?: string;
  id?: string;
  name?: string;
  managerId?: string;
  ownerId?: string;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  store?: StoreRef | string;
  storeId?: string;
  storeName?: string;
  image?: string;
  unit: string;
  price: number;
  discountPrice?: number;
  stock: number;
  isAvailable?: boolean;
}

interface ProductsResponse {
  data?: Product[] | { products?: Product[] };
  products?: Product[];
}

export default function MyStorePage() {
  const { user, authLoading } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    category: '',
    unit: '',
    price: '',
    discountPrice: '',
    stock: '',
    description: '',
    image: '',
  });

  const extractList = (res: ProductsResponse): Product[] => {
    if (Array.isArray(res?.data)) return res.data;
    if (res?.data && 'products' in res.data && Array.isArray(res.data.products)) {
      return res.data.products;
    }
    if (Array.isArray(res?.products)) return res.products;
    return [];
  };

  const getStoreIdFromUser = (u: any): string | undefined =>
    u?.storeId || u?.assignedStoreId || u?.store?._id || u?.store?.id;

  const belongsToManagerStore = (product: Product, u: any): boolean => {
    if (!u || u.role === 'admin') return true;

    const userStoreId = getStoreIdFromUser(u);
    const productStoreId =
      product.storeId ||
      (typeof product.store === 'object' ? product.store?._id || product.store?.id : product.store);

    if (userStoreId && productStoreId) {
      return String(userStoreId) === String(productStoreId);
    }

    if (typeof product.store === 'object') {
      const owner = product.store?.managerId || product.store?.ownerId;
      if (owner && u?.id) return String(owner) === String(u.id);
    }

    // Backend already scope kore dile (e.g. manager-er products-i return korle) show koro
    return true;
  };

const fetchMyProducts = async () => {
  setLoading(true);
  setError('');
  try {
    const res = await apiRequest<ProductsResponse>('/stores/my-products');
    setProducts(extractList(res));
  } catch (err: any) {
    setError(err?.message || 'Failed to load store products');
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    if (!authLoading && user) {
      fetchMyProducts();
    }
  }, [authLoading, user]);

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name || '',
      category: product.category || '',
      unit: product.unit || '',
      price: String(product.price ?? ''),
      discountPrice:
        product.discountPrice !== undefined && product.discountPrice !== null
          ? String(product.discountPrice)
          : '',
      stock: String(product.stock ?? 0),
      description: product.description || '',
      image: product.image || '',
    });
    setError('');
    setMessage('');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      await apiRequest(`/products/update/${editing._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category.trim(),
          unit: form.unit.trim(),
          price: Number(form.price),
          discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
          stock: Number(form.stock),
          description: form.description.trim() || undefined,
          image: form.image.trim() || undefined,
        }),
      });

      setMessage('Product updated successfully.');
      setEditing(null);
      await fetchMyProducts();
    } catch (err: any) {
      setError(err?.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: string, name: string) => {
    const confirmed = window.confirm(`Delete "${name}" from your store?`);
    if (!confirmed) return;

    setDeletingId(productId);
    setError('');
    setMessage('');

    try {
      await apiRequest(`/products/delete/${productId}`, {
        method: 'DELETE',
      });
      setMessage('Product deleted successfully.');
      await fetchMyProducts();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-green-100/70" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-3xl bg-green-50" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Store</h1>
          <p className="text-sm text-slate-500">
            Manage products belonging to your assigned store ({products.length})
          </p>
        </div>

        <Link
          href="/dashboard/manager/add-product"
          className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          + Add Product
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded-3xl border border-green-100 bg-white p-12 text-center shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">No products yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Add your first grocery product to start receiving orders.
          </p>
          <Link
            href="/dashboard/manager/add-product"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Add Product
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const hasDiscount =
              product.discountPrice !== undefined &&
              product.discountPrice !== null &&
              product.discountPrice > 0 &&
              product.discountPrice < product.price;

            const stockBadge =
              product.stock <= 0
                ? 'bg-red-100 text-red-700'
                : product.stock <= 5
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-700';

            const stockLabel =
              product.stock <= 0
                ? 'Out of Stock'
                : product.stock <= 5
                  ? `Low Stock (${product.stock})`
                  : `In Stock (${product.stock})`;

            const storeTitle =
              product.storeName ||
              (typeof product.store === 'object' ? product.store?.name : undefined);

            return (
              <div
                key={product._id}
                className="flex h-full flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xs transition hover:shadow-md"
              >
                <div className="relative h-48 w-full bg-slate-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No Image
                    </div>
                  )}
                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${stockBadge}`}
                  >
                    {stockLabel}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-green-700">
                    {product.category}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Unit: {product.unit}
                    {storeTitle ? ` · ${storeTitle}` : ''}
                  </p>

                  {product.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {product.description}
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    <div className="mb-4 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-slate-900">
                        ৳{hasDiscount ? product.discountPrice : product.price}
                      </span>
                      {hasDiscount && (
                        <span className="text-sm text-slate-400 line-through">
                          ৳{product.price}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="rounded-full border border-green-200 bg-green-50 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === product._id}
                        onClick={() => handleDelete(product._id, product.name)}
                        className="rounded-full border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                      >
                        {deletingId === product._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
                />
                <input
                  type="text"
                  required
                  placeholder="Unit (e.g. 1 kg, 500 g)"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="Price"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Discount Price"
                  value={form.discountPrice}
                  onChange={(e) =>
                    setForm({ ...form, discountPrice: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
                />
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Stock"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
                />
              </div>

              <input
                type="url"
                placeholder="Image URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
              />

              <textarea
                rows={3}
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
              />

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}