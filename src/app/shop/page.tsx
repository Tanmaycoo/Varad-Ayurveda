import React from "react";
import { ShopCatalog } from "@/components/ShopCatalog";
import { CONCERNS } from "@/data/categories";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDictionary, localizeStoreInfo } from "@/lib/i18n";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    concern?: string;
    sort?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [params, rawStoreInfo, categories, products, lang] = await Promise.all([
    searchParams,
    getStoreInfo(),
    getCategories(),
    getProducts(),
    getServerLang(),
  ]);

  const storeInfo = localizeStoreInfo(rawStoreInfo, lang);
  const t = getDictionary(lang);

  const query = params.q || "";
  const concern = params.concern || "";
  const category = params.category || "";
  const rawSort = params.sort;
  const sort =
    rawSort === "newest" ||
    rawSort === "name_asc" ||
    rawSort === "mrp_asc" ||
    rawSort === "mrp_desc"
      ? rawSort
      : "featured";

  const concernObj = CONCERNS.find((c) => c.slug === concern);
  const heading = query
    ? lang === "mr"
      ? `"${query}" साठी शोध निकाल`
      : `Search results for "${query}"`
    : concernObj
      ? lang === "mr"
        ? `${concernObj.name} औषधे`
        : `${concernObj.name} Formulations`
      : t.shop.allTitle;

  const subheading = concernObj
    ? concernObj.description
    : t.shop.defaultCategorySubtitle;

  return (
    <ShopCatalog
      products={products}
      categories={categories}
      storeInfo={storeInfo}
      initialQuery={query}
      initialCategory={category}
      initialConcern={concern}
      initialSort={sort}
      heading={heading}
      subheading={subheading}
    />
  );
}
