'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { ProfileSkeleton } from '@/components/dashboard/ProfileSkeleton';

interface ProfileResponse {
  data?: {
    name?: string;
    email?: string;
    image?: string;
    photoURL?: string;
    phone?: string;
  };
}

export default function AdminProfilePage() {
  const { user, authLoading, refreshUser } = useApp() as any;

  const [form, setForm] = useState({
    name: '',
    phone: '',
    photoURL: '',
  });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      const loadProfile = async () => {
        setLoadingProfile(true);
        setError('');
        try {
          const res = await apiRequest<ProfileResponse>('/users/me');
          const p = res?.data;
          if (p) {
            setForm({
              name: p.name ?? user.name ?? '',
              phone: p.phone ?? '',
              photoURL: p.image ?? p.photoURL ?? '',
            });
          }
        } catch (err: any) {
          setError(err?.message || 'Failed to load profile');
        } finally {
          setLoadingProfile(false);
        }
      };

      loadProfile();
    }
  }, [authLoading, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const res = await apiRequest<ProfileResponse>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          image: form.photoURL.trim(),
        }),
      });

      if (typeof refreshUser === 'function') await refreshUser();
      if (res?.data) {
        setForm({
          name: res.data.name ?? form.name,
          phone: res.data.phone ?? form.phone,
          photoURL: res.data.image ?? res.data.photoURL ?? form.photoURL,
        });
      }
      setMessage('Admin profile updated successfully.');
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

    if (authLoading || loadingProfile) {
    return <ProfileSkeleton />;
  }


  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Profile</h1>
        <p className="text-sm text-slate-500">
          Update your administrator account information
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Email (Read-only)
            </label>
            <input
              type="email"
              disabled
              value={user.email || ''}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="017XXXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Photo URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={form.photoURL}
              onChange={(e) => setForm({ ...form, photoURL: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}