'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface HeroSlide {
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
}

const SLIDES: HeroSlide[] = [
  {
    badge: 'Farm-to-Table Daily',
    title: 'Fresh Fruits & Organic Produce',
    subtitle: 'Handpicked from trusted local growers with transparent everyday pricing.',
    ctaText: 'Shop Fresh Now',
    ctaHref: '/shop?category=Fruits',
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Colorful assortment of fresh organic fruits',
  },
  {
    badge: 'Free Delivery Over ৳1,000',
    title: 'Daily Pantry Essentials, On Time',
    subtitle: 'Rice, honey, dairy, and kitchen staples delivered straight to your doorstep.',
    ctaText: 'Browse Pantry',
    ctaHref: '/shop',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Fresh grocery store aisle filled with produce',
  },
  {
    badge: 'Multi-Store Marketplace',
    title: 'Verified Neighborhood Stores',
    subtitle: 'Compare stocks, unlock bundle savings, and track every order live.',
    ctaText: 'Explore Deals',
    ctaHref: '/shop?sort=price',
    image:
      'https://images.unsplash.com/photo-1506484381205-f7945653044d?auto=format&fit=crop&w=1600&q=85',
    imageAlt: 'Fresh vegetables neatly arranged in a local market',
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[index];

  return (
    <section className="px-4 pt-5 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-6xl min-h-[420px] sm:min-h-[470px] w-full overflow-hidden rounded-3xl bg-neutral-900 text-white shadow-[0_12px_40px_rgba(22,163,74,0.10)]">

        {/* Background Image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0.3, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.3 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={current.image}
              alt={current.imageAlt}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Content */}
        <div className="relative z-10 flex min-h-[420px] sm:min-h-[470px] flex-col justify-between p-7 sm:p-12 lg:p-14">
          <div className="my-auto max-w-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${index}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="space-y-4 sm:space-y-5"
              >
                <span className="inline-block rounded-full bg-green-600/95 px-4 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm">
                  {current.badge}
                </span>
                <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                  {current.title}
                </h1>
                <p className="text-sm leading-relaxed text-white/90 sm:text-base lg:text-lg">
                  {current.subtitle}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={current.ctaHref}
                    className="rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
                  >
                    {current.ctaText}
                  </Link>
                  <Link
                    href="/dashboard/customer"
                    className="rounded-full border border-white/40 bg-white/15 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                  >
                    My Orders
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Dots Only (No Arrow Buttons) */}
          <div className="flex items-center gap-2 pt-6">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-8 bg-green-500' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
