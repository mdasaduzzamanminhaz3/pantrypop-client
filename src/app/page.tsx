import { getProducts } from '@/lib/services';
import { HeroSlider } from '@/components/home/HeroSlider';
import { CategoryStrip } from '@/components/home/CategoryStrip';
import { FeaturedProductsSection } from '@/components/home/FeaturedProductsSection';
import { SpecialOffersSection } from '@/components/home/SpecialOffersSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';
import { FarmToTableSection } from '@/components/home/FarmToTableSection';
import { Reveal } from '@/components/home/Reveal';

export default async function HomePage() {
  const products = await getProducts({ page: 1, limit: 12 });

  return (
    <main className="min-h-screen bg-white">
      <HeroSlider />
      <Reveal>
        <CategoryStrip />
      </Reveal>
      <Reveal>
        <FeaturedProductsSection products={products} />
      </Reveal>
      <Reveal>
        <SpecialOffersSection products={products} />
      </Reveal>
      <Reveal>
        <WhyChooseSection />
      </Reveal>
      <Reveal>
        <FarmToTableSection />
      </Reveal>
    </main>
  );
}
