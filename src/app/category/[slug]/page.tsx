import React from "react";
import { notFound } from "next/navigation";
import { ShopCatalog } from "@/components/ShopCatalog";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";
import { getServerLang } from "@/lib/i18n-server";
import {
  localizeStoreInfo,
  translateCategoryName,
  translateCategorySubtitle,
} from "@/lib/i18n";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const [{ slug }, rawStoreInfo, categories, products, lang] = await Promise.all([
    params,
    getStoreInfo(),
    getCategories(),
    getProducts(),
    getServerLang(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  const storeInfo = localizeStoreInfo(rawStoreInfo, lang);
  const heading = translateCategoryName(category.name, category.slug, lang);
  const subheading = translateCategorySubtitle(
    category.subtitle,
    category.slug,
    category.name,
    lang
  );

  return (
    <ShopCatalog
      products={products}
      categories={categories}
      storeInfo={storeInfo}
      initialCategory={category.slug}
      lockCategory
      heading={heading}
      subheading={subheading}
    />
  );
}
