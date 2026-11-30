import React from "react";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  getStoreInfo,
} from "@/lib/storefront-data";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const [{ slug }, storeInfo, allProducts] = await Promise.all([
    params,
    getStoreInfo(),
    getProducts(),
  ]);

  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(product, allProducts, 4);

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={related}
      storeInfo={storeInfo}
    />
  );
}
