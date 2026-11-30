import React from "react";
import { getCategories } from "@/lib/storefront-data";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getCategories({ includeInactive: true });
  return <AdminCategoriesClient initialCategories={categories} />;
}
