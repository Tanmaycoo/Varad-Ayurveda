"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/types/store";

const CATEGORY_IMAGES = [
  { label: "Churna Jar", url: "/images/products/churna-triphala.jpg" },
  { label: "Herbal Root Jar", url: "/images/products/churna-ashwagandha.jpg" },
  { label: "Tablets Bottle", url: "/images/products/vati-tablets.jpg" },
  { label: "Taila Bottle", url: "/images/products/taila-oil.jpg" },
  { label: "Asava Bottle", url: "/images/products/asava-syrup.jpg" },
  { label: "Avaleha / Ghrita Jar", url: "/images/products/chyawanprash-jar.jpg" },
];

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [image, setImage] = useState(CATEGORY_IMAGES[0].url);
  const [sortOrder, setSortOrder] = useState(initialCategories.length + 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, subtitle, image, sortOrder }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Failed to add category.");
        return;
      }
      setCategories((prev) => [
        ...prev,
        {
          id: data.category.id,
          slug: data.category.slug,
          name: data.category.name,
          subtitle: data.category.subtitle,
          image: data.category.imageUrl,
          sortOrder: data.category.sortOrder,
          isActive: data.category.isActive,
          productCount: 0,
        },
      ]);
      setName("");
      setSubtitle("");
      setSortOrder((s) => s + 1);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: Category) => {
    if (!cat.id) return;
    const next = !cat.isActive;
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: next }),
    });
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: next } : c))
      );
      router.refresh();
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!cat.id) return;
    setError("");
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.message || "Could not delete category.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2A24]">
          Product Categories & Types
        </h1>
        <p className="mt-1 text-sm text-[#6B756F]">
          Organize your advertised Ayurvedic products into categories shown in navigation and filters.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-4 py-3 text-sm text-[#C62828]"
        >
          {error}
        </div>
      )}

      {/* Add Category Form */}
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-5"
      >
        <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
          Add New Category
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="cat-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]"
            >
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Herbal Teas & Infusions"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cat-subtitle"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]"
            >
              Subtitle
            </label>
            <input
              id="cat-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short tagline"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cat-image"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]"
            >
              Thumbnail Image
            </label>
            <select
              id="cat-image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
            >
              {CATEGORY_IMAGES.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1F4129] disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? "Adding..." : "Add Category"}</span>
        </button>
      </form>

      {/* Categories Table */}
      <div className="overflow-hidden rounded-xl border border-[#E3E6E0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E3E6E0] bg-[#FAFAF7] text-xs uppercase text-[#6B756F]">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Products</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E6E0]">
            {categories.map((cat) => (
              <tr key={cat.id || cat.slug} className="hover:bg-[#FAFAF7]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#1F2A24]">{cat.name}</p>
                      <p className="text-xs text-[#6B756F]">{cat.subtitle}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-[#6B756F]">
                  /category/{cat.slug}
                </td>
                <td className="px-4 py-3 text-[#1F2A24]">
                  {cat.productCount ?? 0}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      cat.isActive
                        ? "bg-[#2E7D32]/10 text-[#2E7D32]"
                        : "bg-gray-100 text-[#6B756F]"
                    }`}
                  >
                    {cat.isActive ? (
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
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="rounded p-1.5 text-[#6B756F] hover:text-[#C62828]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
