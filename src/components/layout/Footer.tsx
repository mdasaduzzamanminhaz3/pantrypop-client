import Link from 'next/link';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="px-4 pb-8 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-green-100 bg-white shadow-[0_8px_30px_rgba(22,163,74,0.06)]">
        <div className="grid gap-10 px-6 py-12 sm:px-10 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3.5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white shadow-sm">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Pantry<span className="text-green-600">pop</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600">
              Fresh groceries, local orchards, and multi-store delivery crafted for everyday households.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-700">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/shop" className="transition hover:text-green-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Fruits"
                  className="transition hover:text-green-600"
                >
                  Fresh Fruits
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Vegetables"
                  className="transition hover:text-green-600"
                >
                  Organic Vegetables
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition hover:text-green-600">
                  Track Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-700">
              Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/dashboard/customer"
                  className="transition hover:text-green-600"
                >
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/manager"
                  className="transition hover:text-green-600"
                >
                  Store Manager Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/admin"
                  className="transition hover:text-green-600"
                >
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-sm text-slate-600">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-700">
              Contact
            </h3>
            <p className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              Dhaka, Bangladesh
            </p>
            <p className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Phone className="h-3.5 w-3.5" />
              </span>
              +880 1700-000000
            </p>
            <p className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Mail className="h-3.5 w-3.5" />
              </span>
              support@pantrypop.local
            </p>
          </div>
        </div>

        <div className="border-t border-green-100 bg-green-50/50 px-6 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Pantrypop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
