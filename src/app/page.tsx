import { Product } from '@/lib/types';
import { HeroSlider } from '@/components/home/HeroSlider';
import { CategoryStrip } from '@/components/home/CategoryStrip';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { SpecialOffersSection } from '@/components/home/SpecialOffersSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';
import { FarmToTableSection } from '@/components/home/FarmToTableSection';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

async function getHomeProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE}/products?page=1&limit=12`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const products = await getHomeProducts();

  return (
    <main className="min-h-screen bg-slate-50">
      <HeroSlider />
      <CategoryStrip />
      <FeaturedProductsSection products={products} />
      <SpecialOffersSection products={products} />
      <WhyChooseSection />
      <FarmToTableSection />
    </main>
  );
}
