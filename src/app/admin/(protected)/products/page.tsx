import React from "react";
import { getCategories, getProducts } from "@/lib/storefront-data";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true, includeAdminFields: true }),
    getCategories({ includeInactive: true }),
  ]);

  return (
    <AdminProductsClient initialProducts={products} categories={categories} />
  );
}
