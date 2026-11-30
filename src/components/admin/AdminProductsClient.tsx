"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  Edit,
  Eye,
  EyeOff,
  FileSpreadsheet,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Category, Product } from "@/types/store";
import { formatFormLabel, getMinMrp } from "@/lib/catalog";
import { formatINR } from "@/lib/whatsapp";

interface AdminProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export function AdminProductsClient({
  initialProducts,
  categories,
}: AdminProductsClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">(
    "all"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 30;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categorySlug !== categoryFilter) return false;
      if (statusFilter === "active" && !p.isActive) return false;
      if (statusFilter === "hidden" && p.isActive) return false;
      if (q) {
        const text = `${p.name} ${p.hindiName} ${p.brand} ${p.categoryName} ${p.variants.map((v) => v.sku).join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  const toggleFlag = async (
    product: Product,
    field: "isActive" | "isBestSeller"
  ) => {
    setBusyId(product.id);
    const nextVal = !product[field];
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextVal }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, [field]: nextVal } : p
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    if (
      !window.confirm(
        `Delete "${product.name}" from the showcase website? This cannot be undone.`
      )
    ) {
      return;
    }
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2A24]">
            Advertised Products ({products.length})
          </h1>
          <p className="mt-1 text-sm text-[#6B756F]">
            Add, edit, feature, or hide Ayurvedic formulations shown on your public website.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/export?format=xlsx"
            download="ayurvedic_catalog_export.xlsx"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E3E6E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F2A24] transition hover:border-[#2F5D3A]"
          >
            <Download className="h-4 w-4 text-[#2F5D3A]" />
            <span>Export Excel</span>
          </a>
          <Link
            href="/admin/products/import"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2F5D3A] bg-white px-4 py-2.5 text-sm font-semibold text-[#2F5D3A] transition hover:bg-[#FAFAF7]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Import Excel / CSV</span>
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4129]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E3E6E0] bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B756F]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, brand, or code..."
            className="h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] pl-9 pr-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by visibility"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "active" | "hidden")
          }
          className="h-10 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="active">Visible on Site</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#E3E6E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E3E6E0] bg-[#FAFAF7] text-xs uppercase text-[#6B756F]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category & Form</th>
                <th className="px-4 py-3">Packs & MRP</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E6E0]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-[#6B756F]"
                  >
                    No products match your filter.
                  </td>
                </tr>
              ) : (
                paginated.map((product) => {
                  const minMrp = getMinMrp(product);
                  const isBusy = busyId === product.id;
                  return (
                    <tr key={product.id} className="hover:bg-[#FAFAF7]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.images[0]?.url}
                            alt={product.name}
                            className="h-11 w-11 rounded object-cover"
                          />
                          <div>
                            <Link
                              href={`/admin/products/${product.id}`}
                              className="font-semibold text-[#1F2A24] hover:text-[#2F5D3A]"
                            >
                              {product.name}
                            </Link>
                            {product.hindiName && (
                              <p className="text-xs text-[#6B756F]">
                                {product.hindiName}
                              </p>
                            )}
                            <p className="text-[11px] text-[#6B756F]">
                              {product.brand} • {product.variants[0]?.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[#1F2A24]">{product.categoryName}</p>
                        <p className="text-xs text-[#6B756F]">
                          {formatFormLabel(product.dosageForm || product.form)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6B756F]">
                        <p className="font-medium text-[#1F2A24]">
                          {product.variants.map((v) => v.packSize).join(", ")}
                        </p>
                        <p>
                          {minMrp !== null
                            ? `MRP ${formatINR(minMrp)}`
                            : "No MRP"}
                          {product.variants[0]?.ptr !== null &&
                          product.variants[0]?.ptr !== undefined
                            ? ` • PTR ${formatINR(product.variants[0].ptr)}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => toggleFlag(product, "isActive")}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                              product.isActive
                                ? "bg-[#2E7D32]/10 text-[#2E7D32]"
                                : "bg-gray-100 text-[#6B756F]"
                            }`}
                          >
                            {product.isActive ? (
                              <>
                                <Eye className="h-3 w-3" />
                                <span>Visible</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" />
                                <span>Hidden</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => toggleFlag(product, "isBestSeller")}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                              product.isBestSeller
                                ? "bg-[#C8963E]/25 text-[#7A5410]"
                                : "bg-gray-100 text-[#6B756F]"
                            }`}
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>
                              {product.isBestSeller ? "Signature" : "Standard"}
                            </span>
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E3E6E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F2A24] hover:border-[#2F5D3A]"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(product)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex items-center rounded-lg border border-[#E3E6E0] bg-white p-1.5 text-[#6B756F] hover:border-[#C62828] hover:text-[#C62828]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E3E6E0] bg-[#FAFAF7] px-4 py-3 text-xs text-[#6B756F]">
            <span>
              Page {safePage} of {totalPages} ({filtered.length} products)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded border border-[#E3E6E0] bg-white px-3 py-1.5 font-medium text-[#1F2A24] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded border border-[#E3E6E0] bg-white px-3 py-1.5 font-medium text-[#1F2A24] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
