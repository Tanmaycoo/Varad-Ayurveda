import React from "react";
import { ShopCatalog } from "@/components/ShopCatalog";
import { CONCERNS } from "@/data/categories";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";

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
  const [params, storeInfo, categories, products] = await Promise.all([
    searchParams,
    getStoreInfo(),
    getCategories(),
    getProducts(),
  ]);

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
    ? `Search results for "${query}"`
    : concernObj
      ? `${concernObj.name} Formulations`
      : "Ayurvedic Product Catalog";

  const subheading = concernObj
    ? concernObj.description
    : "Browse classical churnas, vatis, ghritas, tailas, and herbal formulations with complete details.";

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
