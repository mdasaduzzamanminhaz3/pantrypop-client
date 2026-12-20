import { getProducts } from '@/lib/services';
import { HeroSlider } from '@/components/home/HeroSlider';
import { CategoryStrip } from '@/components/home/CategoryStrip';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { SpecialOffersSection } from '@/components/home/SpecialOffersSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';
import { FarmToTableSection } from '@/components/home/FarmToTableSection';

export default async function HomePage() {
  const products = await getProducts({ page: 1, limit: 12 });

  return (
    <main className="min-h-screen bg-white">
      <HeroSlider />
      <CategoryStrip />
      <FeaturedProductsSection products={products} />
      <SpecialOffersSection products={products} />
      <WhyChooseSection />
      <FarmToTableSection />
    </main>
  );
}
