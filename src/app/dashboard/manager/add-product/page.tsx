'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { AddProductSkeleton } from '@/components/dashboard/AddProductSkeleton';

const CATEGORIES = [
  'Fruits & Vegetables',
  'Dairy & Eggs',
  'Meat & Fish',
  'Rice, Grains & Pulses',
  'Oil & Spices',
  'Bakery & Snacks',
  'Beverages',
  'Personal Care',
];

const UNITS = ['1 kg', '500 g', '250 g', '1 L', '500 ml', '1 dozen', '1 pack', '1 pc'];

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export default function AddProductPage() {
  const router = useRouter();
  const { user, authLoading } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [stock, setStock] = useState('');

  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const uploadSingleToImgBB = async (file: File, imgbbKey: string): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
      { method: 'POST', body: formData }
    );
    const data = await res.json();
    const uploadedUrl = data?.data?.display_url || data?.data?.url;

    if (!res.ok || !data?.success || !uploadedUrl) {
      throw new Error(data?.error?.message || `Failed to upload ${file.name}`);
    }
    return uploadedUrl;
  };

  const handleMultipleImageUpload = async (files: FileList | File[]) => {
    setError('');
    const list = Array.from(files);
    if (!list.length) return;

    if (images.length + list.length > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} images allowed per product.`);
      return;
    }

    for (const file of list) {
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" is larger than 10MB.`);
        return;
      }
    }

    const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!imgbbKey) {
      setError(
        'NEXT_PUBLIC_IMGBB_API_KEY set kora nei—nicher URL box-e direct image URL add koro.'
      );
      return;
    }

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of list) {
        const url = await uploadSingleToImgBB(file, imgbbKey);
        uploadedUrls.push(url);
      }

      setImages((prev) => [...prev, ...uploadedUrls]);
      showToast(`${uploadedUrls.length} image(s) uploaded to ImgBB.`);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload image(s)');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;

    if (images.length >= MAX_FILES) {
      setError(`Maximum ${MAX_FILES} images allowed per product.`);
      return;
    }

    setError('');
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numericPrice = Number(price);
    const numericDiscount = discountPrice ? Number(discountPrice) : undefined;
    const numericStock = Number(stock);

    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid product price.');
      return;
    }

    if (numericDiscount !== undefined && numericDiscount >= numericPrice) {
      setError('Discounted price must be lower than regular price.');
      return;
    }

    if (Number.isNaN(numericStock) || numericStock < 0) {
      setError('Please enter a valid stock quantity.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/products/create', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          category,
          storeName: storeName.trim(),
          description: description.trim(),
          price: numericPrice,
          discountPrice: numericDiscount,
          unit: unit.trim(),
          stock: numericStock,
          image: images[0] || undefined,
          images,
        }),
      });

      showToast('Product added successfully!');
      router.push('/dashboard/manager/my-store');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Failed to add product');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <AddProductSkeleton />;
  }


  if (!user || (user.role !== 'store_manager' && user.role !== 'admin')) {
    return (
      <div className="rounded-3xl border border-green-100 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Store Manager Access Only</h1>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add Product</h1>
          <p className="text-sm text-slate-500">
            Add a new grocery item to your assigned store inventory
          </p>
        </div>
        <Link
          href="/dashboard/manager/my-store"
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to My Store
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Miniket Rice"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Store Name *
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g. GreenBasket Dhaka"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Unit *
            </label>
            <input
              type="text"
              list="unit-options"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. 1 kg, 500 ml"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
            <datalist id="unit-options">
              {UNITS.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Price (৳) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="120"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Discounted Price (৳)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Stock Quantity *
            </label>
            <input
              type="number"
              required
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="50"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Description *
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Freshness, origin, storage instructions..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-dashed border-green-200 bg-green-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Product Images ({images.length}/{MAX_FILES})
              </label>
              <p className="text-xs text-slate-500">
                First image will be used as the main thumbnail
              </p>
            </div>
            <label className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-green-700 ring-1 ring-green-200 hover:bg-green-50">
              {uploadingImage ? 'Uploading...' : 'Upload Files'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={uploadingImage || images.length >= MAX_FILES}
                onChange={(e) => {
                  if (e.target.files?.length) {
                    handleMultipleImageUpload(e.target.files);
                  }
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste image URL (https://...)"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
            <button
              type="button"
              onClick={handleAddUrl}
              disabled={uploadingImage || images.length >= MAX_FILES}
              className="rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
            >
              Add URL
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-3 pt-1 sm:grid-cols-4">
              {images.map((url, idx) => (
                <div key={`${url}-${idx}`} className="group relative">
                  <img
                    src={url}
                    alt={`Preview ${idx + 1}`}
                    className="h-24 w-full rounded-xl border border-slate-200 object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-md bg-emerald-700/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label={`Remove image ${idx + 1}`}
                    className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 px-2 py-0.5 text-xs font-semibold text-white hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || uploadingImage}
          className="w-full rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
        >
          {submitting ? 'Adding Product...' : 'Add Product'}
        </button>
      </form>
    </div>
  );
}