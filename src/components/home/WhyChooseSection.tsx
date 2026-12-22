import { ShieldCheck, Truck, BadgePercent, Lock, type LucideIcon } from 'lucide-react';

interface WhyChooseItem {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const ITEMS: WhyChooseItem[] = [
  {
    icon: ShieldCheck,
    title: 'Fresh and Quality Products',
    desc: 'Every batch is checked for freshness and accurate weights before dispatch.',
  },
  {
    icon: BadgePercent,
    title: 'Affordable Prices',
    desc: 'Transparent everyday pricing with regular discounts and special offers.',
  },
  {
    icon: Truck,
    title: 'Fast Home Delivery',
    desc: 'Quick doorstep delivery with free delivery on orders over ৳1,000.',
  },
  {
    icon: Lock,
    title: 'Secure Payment System',
    desc: 'Pay safely with Stripe card payment or choose Cash on Delivery.',
  },
];

export function WhyChooseSection() {
  return (
    <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 space-y-1.5">
          <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            Our Promise
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Why Choose Pantrypop
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-3xl border border-green-100 bg-white p-5 shadow-[0_4px_20px_rgba(22,163,74,0.05)] transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-[0_12px_30px_rgba(22,163,74,0.10)]"
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
