import Link from 'next/link';
import {
  Apple,
  Carrot,
  Egg,
  Wheat,
  ShoppingBasket,
  type LucideIcon,
} from 'lucide-react';

interface CategoryItem {
  label: string;
  icon: LucideIcon;
}

const CATEGORIES: CategoryItem[] = [
  { label: 'Fruits', icon: Apple },
  { label: 'Vegetables', icon: Carrot },
  { label: 'Dairy & Eggs', icon: Egg },
  { label: 'Grains & Rice', icon: Wheat },
  { label: 'Grocery', icon: ShoppingBasket },
];

export function CategoryStrip() {
  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Shop by Category
          </h2>
          <Link
            href="/shop"
            className="text-sm font-semibold text-green-600 transition hover:text-green-700 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="-mx-1 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto scroll-smooth px-1 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map(({ label, icon: Icon }) => (
            <Link
              key={label}
              href={`/shop?category=${encodeURIComponent(label)}`}
              className="group flex min-h-[118px] w-[44%] shrink-0 snap-start flex-col items-center justify-center gap-2.5 rounded-2xl border border-green-100 bg-white px-4 py-5 text-center shadow-[0_4px_20px_rgba(22,163,74,0.05)] transition hover:-translate-y-0.5 hover:border-green-500 hover:bg-green-50/50 sm:w-[31%] lg:w-[calc((100%-3rem)/5)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-slate-800 group-hover:text-green-700">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
