import Link from 'next/link';
import {
  Leaf,
  Mail,
  Phone,
  MapPin,
  Truck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const EXPLORE_LINKS = [
  { href: '/shop', label: 'All Products' },
  { href: '/shop?category=Fruits', label: 'Fresh Fruits' },
  { href: '/shop?category=Vegetables', label: 'Organic Vegetables' },
  { href: '/orders', label: 'Track Orders' },
  { href: '/cart', label: 'My Cart' },
];

const PORTAL_LINKS = [
  { href: '/dashboard/customer', label: 'Customer Dashboard' },
  { href: '/dashboard/manager', label: 'Store Manager Portal' },
  { href: '/dashboard/admin', label: 'Admin Console' },
  { href: '/login', label: 'Sign In' },
  { href: '/register', label: 'Create Account' },
];

const PERKS = [
  { icon: Truck, label: 'Fast local delivery' },
  { icon: ShieldCheck, label: 'Secure checkout' },
  { icon: Leaf, label: 'Fresh, quality checked' },
];

export function Footer() {
  return (
    <footer className="px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-green-700 via-green-800 to-green-950 text-white shadow-[0_16px_40px_rgba(22,101,52,0.25)]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 space-y-3 lg:col-span-4">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <img
                src="/logo1.png"
                alt="Pantrypop logo"
                className="h-11 w-11 rounded-full bg-white object-cover p-0.5"
              />
              <span className="text-lg font-bold tracking-tight">
                PANTRY<span className="text-green-300">POP</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-green-100/90">
              Fresh groceries, local orchards, and multi-store delivery
              crafted for everyday households.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PERKS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-green-50 ring-1 ring-white/15"
                >
                  <Icon className="h-3.5 w-3.5 text-green-300" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Explore */}
          <nav aria-label="Explore" className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-300">
              Explore
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-green-50/90">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="transition hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Portals */}
          <nav aria-label="Portals" className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-300">
              Portals
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-green-50/90">
              {PORTAL_LINKS.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="transition hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-green-300">
              Contact
            </h3>
            <div className="mt-3.5 space-y-2.5 text-sm text-green-50/90">
              <p className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-green-300 ring-1 ring-white/15">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                Dhaka, Bangladesh
              </p>
              <p>
                <a
                  href="tel:+8801700000000"
                  className="flex items-center gap-2.5 transition hover:text-white"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-green-300 ring-1 ring-white/15">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  +880 1700-000000
                </a>
              </p>
              <p>
                <a
                  href="mailto:support@pantrypop.local"
                  className="flex items-center gap-2.5 break-all transition hover:text-white"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-green-300 ring-1 ring-white/15">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  support@pantrypop.local
                </a>
              </p>
              <p className="flex items-center gap-2 pt-1 text-xs text-green-200/80">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-green-300" />
                Need help picking groceries? Try the AI Assistant.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 bg-black/15 px-5 py-4 text-center text-xs text-green-100/80 sm:flex-row sm:px-8 sm:text-left">
          <p>
            © {new Date().getFullYear()} Pantrypop. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-green-300" />
            Fresh from local stores to your door
          </p>
        </div>
      </div>
    </footer>
  );
}
