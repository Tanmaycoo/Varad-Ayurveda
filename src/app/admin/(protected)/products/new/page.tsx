import React from "react";
import { getBrands, getCategories } from "@/lib/storefront-data";
import { AdminProductForm } from "@/components/admin/AdminProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    getCategories({ includeInactive: true }),
    getBrands(),
  ]);

  return (
    <AdminProductForm
      mode="create"
      categories={categories}
      existingBrands={brands.map((b) => b.name)}
    />
  );
}
