import React from "react";
import { notFound } from "next/navigation";
import {
  getBrands,
  getCategories,
  getProductById,
} from "@/lib/storefront-data";
import { AdminProductForm } from "@/components/admin/AdminProductForm";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    getProductById(id),
    getCategories({ includeInactive: true }),
    getBrands(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <AdminProductForm
      mode="edit"
      initialProduct={product}
      categories={categories}
      existingBrands={brands.map((b) => b.name)}
    />
  );
}
