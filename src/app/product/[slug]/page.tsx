import React from 'react';
import { notFound } from 'next/navigation';
import { getProductBySlug, PRODUCTS } from '@/data/products';
import { ProductDetailClient } from '@/components/sections/ProductDetailClient';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  return <ProductDetailClient product={product} />;
}
