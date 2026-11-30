import React from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  FolderTree,
  MessageCircle,
  Package,
  PlusCircle,
  Settings,
  Sparkles,
} from "lucide-react";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";
import { formatFormLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [products, categories, storeInfo] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories({ includeInactive: true }),
    getStoreInfo(),
  ]);

  const activeProductsCount = products.filter((p) => p.isActive).length;
  const featuredCount = products.filter((p) => p.isBestSeller).length;
  const recentProducts = products.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2A24]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#6B756F]">
            All updates made here appear immediately on the public advertisement website.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products/import"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2F5D3A] bg-white px-4 py-2.5 text-sm font-semibold text-[#2F5D3A] transition hover:bg-[#FAFAF7]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Seed / Import Excel</span>
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4129]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-center justify-between text-[#6B756F]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Visible Products
            </span>
            <Package className="h-4 w-4 text-[#2F5D3A]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#1F2A24]">
            {activeProductsCount}
          </p>
          <p className="mt-1 text-xs text-[#6B756F]">
            {products.length} total in catalog
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-center justify-between text-[#6B756F]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Categories
            </span>
            <FolderTree className="h-4 w-4 text-[#2F5D3A]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#1F2A24]">
            {categories.filter((c) => c.isActive).length}
          </p>
          <p className="mt-1 text-xs text-[#6B756F]">
            Active formulation groups
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-center justify-between text-[#6B756F]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Signature Picks
            </span>
            <Sparkles className="h-4 w-4 text-[#C8963E]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#1F2A24]">
            {featuredCount}
          </p>
          <p className="mt-1 text-xs text-[#6B756F]">
            Highlighted on home page
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-center justify-between text-[#6B756F]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Enquiry WhatsApp
            </span>
            <MessageCircle className="h-4 w-4 text-[#2E7D32]" />
          </div>
          <p className="mt-2 font-serif text-xl font-bold text-[#1F2A24]">
            {storeInfo.phone}
          </p>
          <p className="mt-1 text-xs text-[#6B756F]">
            Reference MRP: {storeInfo.showMrp ? "Shown" : "Hidden"}
          </p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/products"
          className="rounded-xl border border-[#E3E6E0] bg-white p-5 transition hover:border-[#2F5D3A]"
        >
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            Manage Products
          </h2>
          <p className="mt-1 text-xs text-[#6B756F]">
            Edit descriptions, ingredients, pack sizes, optional MRP, or visibility.
          </p>
        </Link>

        <Link
          href="/admin/categories"
          className="rounded-xl border border-[#E3E6E0] bg-white p-5 transition hover:border-[#2F5D3A]"
        >
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            Add Product Categories
          </h2>
          <p className="mt-1 text-xs text-[#6B756F]">
            Add new Ayurvedic product types such as Herbal Teas, Bhasma, or Oils.
          </p>
        </Link>

        <Link
          href="/admin/settings"
          className="rounded-xl border border-[#E3E6E0] bg-white p-5 transition hover:border-[#2F5D3A]"
        >
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#2F5D3A]" />
            <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
              Ad & Store Settings
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#6B756F]">
            Update hero banner text, WhatsApp number, store address, and MRP toggle.
          </p>
        </Link>
      </div>

      {/* Recent Formulations */}
      <div className="overflow-hidden rounded-xl border border-[#E3E6E0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E3E6E0] px-5 py-4">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            Advertised Formulations
          </h2>
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-[#2F5D3A] hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E3E6E0] bg-[#FAFAF7] text-xs uppercase text-[#6B756F]">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Form</th>
                <th className="px-5 py-3">Pack Sizes</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E6E0]">
              {recentProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#FAFAF7]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images[0]?.url}
                        alt={product.name}
                        className="h-10 w-10 rounded object-cover"
                      />
                      <div>
                        <p className="font-semibold text-[#1F2A24]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#6B756F]">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#1F2A24]">
                    {product.categoryName}
                  </td>
                  <td className="px-5 py-3 text-[#6B756F]">
                    {formatFormLabel(product.dosageForm || product.form)}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#6B756F]">
                    {product.variants.map((v) => v.packSize).join(", ")}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        product.isActive
                          ? "bg-[#2E7D32]/10 text-[#2E7D32]"
                          : "bg-gray-100 text-[#6B756F]"
                      }`}
                    >
                      {product.isActive ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-xs font-semibold text-[#2F5D3A] hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
