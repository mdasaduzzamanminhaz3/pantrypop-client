import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import {
  getProductById,
  getRelatedProducts,
  getSession,
} from '@/lib/services';
import { ProductDetailsClient } from './ProductDetailsClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const cookieHeader = (await cookies()).toString();

  const [product, user] = await Promise.all([
    getProductById(id),
    cookieHeader ? getSession(cookieHeader) : Promise.resolve(null),
  ]);

  if (!product) {
    notFound();
  }

  // if (!user) {
  //   redirect(`/login?redirect=${encodeURIComponent(`/shop/${id}`)}`);
  // }

  const relatedProducts = await getRelatedProducts(
    product.category,
    product._id
  );

  return (
    <main className="min-h-screen bg-white">
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts}
        user={user}
      />
    </main>
  );
}