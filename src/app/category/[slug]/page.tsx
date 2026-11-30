import React from "react";
import { notFound } from "next/navigation";
import { ShopCatalog } from "@/components/ShopCatalog";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const [{ slug }, storeInfo, categories, products] = await Promise.all([
    params,
    getStoreInfo(),
    getCategories(),
    getProducts(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  return (
    <ShopCatalog
      products={products}
      categories={categories}
      storeInfo={storeInfo}
      initialCategory={category.slug}
      lockCategory
      heading={category.name}
      subheading={category.subtitle}
    />
  );
}
