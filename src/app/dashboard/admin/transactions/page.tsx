'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Receipt,
  Search,
  RefreshCw,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AdminTransactionItem } from '@/lib/types';
import {
  getAdminTransactions,
  type TransactionsPaginationMeta,
} from '@/lib/services';

type StatusFilter = 'all' | 'paid' | 'pending' | 'failed' | 'refunded';

const PAGE_SIZE = 10;

const EMPTY_PAGINATION: TransactionsPaginationMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 1,
  hasPrevPage: false,
  hasNextPage: false,
};

const STATUS_BADGE: Record<string, string> = {
  paid: 'bg-green-50 text-green-700 ring-1 ring-green-200/70',
  completed: 'bg-green-50 text-green-700 ring-1 ring-green-200/70',
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
  failed: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
  refunded: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/70',
};

const getTxnId = (txn: AdminTransactionItem): string =>
  txn._id || txn.id || txn.orderId || txn.transactionId || '';

export default function ManageTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransactionItem[]>([]);
  const [pagination, setPagination] =
    useState<TransactionsPaginationMeta>(EMPTY_PAGINATION);
  const [serverVolume, setServerVolume] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, debouncedSearch]);

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminTransactions({
        paymentStatus: statusFilter,
        search: debouncedSearch,
        page: currentPage,
        limit: PAGE_SIZE,
      });
      setTransactions(res.transactions);
      setPagination(res.pagination);
      setServerVolume(
        typeof res.summary?.totalVolume === 'number'
          ? res.summary.totalVolume
          : null
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to load transactions'
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch, currentPage]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const summary = useMemo(() => {
    let pageVolume = 0;
    let paidCount = 0;
    let pendingCount = 0;

    for (const item of transactions) {
      pageVolume += Number(item.amount || 0);
      const st = (item.paymentStatus || '').toLowerCase();
      if (st === 'paid' || st === 'completed') paidCount += 1;
      if (st === 'pending') pendingCount += 1;
    }

    return {
      totalVolume: serverVolume ?? pageVolume,
      paidCount,
      pendingCount,
    };
  }, [transactions, serverVolume]);

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = Math.min(pagination.page || currentPage, totalPages);
  const startIndex =
    pagination.total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, pagination.total);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manage Transactions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor platform payment records, methods, and statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTransactions()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div>
            <p className="text-xs font-medium text-slate-500">Filtered Volume</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              ৳{summary.totalVolume.toLocaleString()}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <CreditCard className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div>
            <p className="text-xs font-medium text-slate-500">Paid (Page)</p>
            <p className="mt-1 text-2xl font-bold text-green-700">
              {summary.paidCount}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div>
            <p className="text-xs font-medium text-slate-500">Pending (Page)</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">
              {summary.pendingCount}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by order ID, txn ID, customer, or store..."
            className="w-full rounded-xl bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            ['all', 'paid', 'pending', 'failed', 'refunded'] as StatusFilter[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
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
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
          <div className="h-16 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-14 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <Receipt className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-slate-900">
            No transactions found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try changing the payment status filter or clearing your search.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Order / Txn</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((txn, idx) => {
                  const rawId = getTxnId(txn);
                  const displayOrderId =
                    txn.orderNumber ||
                    (rawId ? rawId.slice(-8).toUpperCase() : 'N/A');
                  const st = (txn.paymentStatus || 'pending').toLowerCase();
                  const badgeClass =
                    STATUS_BADGE[st] ||
                    'bg-slate-50 text-slate-700 ring-1 ring-slate-200/70';

                  return (
                    <tr
                      key={
                        rawId ||
                        txn.transactionId ||
                        `${txn.customerEmail || 'txn'}-${idx}`
                      }
                      className="transition hover:bg-slate-50/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          #{displayOrderId}
                        </p>
                        {txn.transactionId && (
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                            Txn: {txn.transactionId}
                          </p>
                        )}
                        {txn.createdAt && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {new Date(txn.createdAt).toLocaleDateString(
                              'en-GB',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">
                          {txn.customerName || 'Customer'}
                        </p>
                        {txn.customerEmail && (
                          <p className="text-xs text-slate-500">
                            {txn.customerEmail}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold uppercase text-slate-700">
                          {txn.paymentMethod || 'cod'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeClass}`}
                        >
                          {st}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right font-bold text-slate-900">
                        ৳{Number(txn.amount || 0).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Server Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5 text-xs text-slate-600">
            <p>
              Showing{' '}
              <span className="font-semibold text-slate-900">{startIndex}</span>
              –
              <span className="font-semibold text-slate-900">{endIndex}</span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">
                {pagination.total}
              </span>{' '}
              transactions
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!pagination.hasPrevPage && safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 min-w-8 rounded-full px-2.5 font-semibold transition ${
                      page === safePage
                        ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={!pagination.hasNextPage && safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
