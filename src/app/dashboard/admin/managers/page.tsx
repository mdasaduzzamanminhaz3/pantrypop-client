'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Ban,
  Store,
  RefreshCw,
} from 'lucide-react';
import { StoreManagerItem } from '@/lib/types';
import {
  getStoreManagers,
  toggleStoreManagerStatus,
} from '@/lib/services';

type FilterType = 'all' | 'active' | 'inactive';

export default function ManageStoreManagersPage() {
  const [managers, setManagers] = useState<StoreManagerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadManagers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getStoreManagers();
      setManagers(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to load store managers'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadManagers();
  }, [loadManagers]);

  const handleToggleStatus = async (manager: StoreManagerItem) => {
    const id = manager._id || manager.id || '';
    if (!id) return;

    const nextActive = !manager.isActive;

    try {
      setBusyId(id);
      setError('');
      setToast('');

      const updated = await toggleStoreManagerStatus(id, nextActive);

      setManagers((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.id;
          if (itemId !== id) return item;
          return updated ?? { ...item, isActive: nextActive };
        })
      );

      setToast(
        nextActive
          ? `${manager.name || 'Manager'} account activated.`
          : `${manager.name || 'Manager'} account deactivated.`
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Could not update manager status'
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredManagers = useMemo(() => {
    const q = search.trim().toLowerCase();

    return managers.filter((m) => {
      if (filter === 'active' && !m.isActive) return false;
      if (filter === 'inactive' && m.isActive) return false;

      if (!q) return true;
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.storeName || '').toLowerCase().includes(q)
      );
    });
  }, [managers, search, filter]);

  const activeCount = managers.filter((m) => m.isActive).length;
  const inactiveCount = managers.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manage Store Managers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review registered store managers and control their account access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadManagers()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Mini Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <p className="text-xs font-medium text-slate-500">Total Managers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {managers.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <p className="text-xs font-medium text-slate-500">Active Accounts</p>
          <p className="mt-1 text-2xl font-bold text-green-700">
            {activeCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <p className="text-xs font-medium text-slate-500">Deactivated</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {inactiveCount}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or store..."
            className="w-full rounded-xl bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'active', 'inactive'] as FilterType[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}
      {toast && (
        <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 ring-1 ring-green-200/70">
          {toast}
        </div>
      )}

      {/* Table / States */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
        </div>
      ) : filteredManagers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-14 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <Users className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-slate-900">
            No store managers found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search query or changing the status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Manager</th>
                  <th className="px-5 py-3.5">Store</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredManagers.map((manager) => {
                  const id = manager._id || manager.id || '';
                  const isBusy = busyId === id;

                  return (
                    <tr
                      key={id || manager.email}
                      className="transition hover:bg-slate-50/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {manager.name || 'Unnamed Manager'}
                        </p>
                        <p className="text-xs text-slate-500">{manager.email}</p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <Store className="h-3.5 w-3.5 text-green-600" />
                          {manager.storeName || 'Assigned Store'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {manager.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200/70">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200/70">
                            <Ban className="h-3.5 w-3.5" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleStatus(manager)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                            manager.isActive
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80 hover:bg-rose-100'
                              : 'bg-green-50 text-green-700 ring-1 ring-green-200/80 hover:bg-green-100'
                          }`}
                        >
                          {isBusy
                            ? 'Updating...'
                            : manager.isActive
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
