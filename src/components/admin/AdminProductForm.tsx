"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react";
import { CONCERNS } from "@/data/categories";
import { ALL_PRODUCT_FORMS, DOSHA_LABELS } from "@/lib/catalog";
import type {
  Category,
  ConcernSlug,
  Dosha,
  Product,
} from "@/types/store";

const PRESET_IMAGES = [
  { label: "Ashwagandha Jar", url: "/images/products/churna-ashwagandha.jpg" },
  { label: "Triphala Amber Jar", url: "/images/products/churna-triphala.jpg" },
  { label: "Herbal Tablets Bottle", url: "/images/products/vati-tablets.jpg" },
  { label: "Taila Oil Bottle", url: "/images/products/taila-oil.jpg" },
  { label: "Asava / Arishta Bottle", url: "/images/products/asava-syrup.jpg" },
  { label: "Chyawanprash / Ghrita Jar", url: "/images/products/chyawanprash-jar.jpg" },
];

interface VariantRow {
  packSize: string;
  mrp: string;
  ptr: string;
  sku: string;
}

interface AdminProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
  categories: Category[];
  existingBrands: string[];
}

export function AdminProductForm({
  mode,
  initialProduct,
  categories,
  existingBrands,
}: AdminProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct?.name || "");
  const [hindiName, setHindiName] = useState(initialProduct?.hindiName || "");
  const [brandName, setBrandName] = useState(
    initialProduct?.brand || existingBrands[0] || "Dabur"
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || categories[0]?.id || ""
  );
  const [dosageForm, setDosageForm] = useState(
    initialProduct?.dosageForm || "Liquid"
  );
  const [doshas, setDoshas] = useState<Dosha[]>(
    initialProduct?.doshas || ["vata"]
  );
  const [concerns, setConcerns] = useState<ConcernSlug[]>(
    initialProduct?.concerns || []
  );
  const [prescriptionRequired, setPrescriptionRequired] = useState(
    initialProduct?.prescriptionRequired || false
  );
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [isBestSeller, setIsBestSeller] = useState(
    initialProduct?.isBestSeller ?? false
  );
  const [isNewArrival, setIsNewArrival] = useState(
    initialProduct?.isNewArrival ?? true
  );

  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [ingredients, setIngredients] = useState(
    initialProduct?.ingredients || ""
  );
  const [benefitsText, setBenefitsText] = useState(
    initialProduct?.benefits.join("\n") || ""
  );
  const [dosageUsage, setDosageUsage] = useState(
    initialProduct?.dosageUsage || ""
  );
  const [precautions, setPrecautions] = useState(
    initialProduct?.precautions || ""
  );

  const [imageUrl, setImageUrl] = useState(
    initialProduct?.images[0]?.url || "/images/products/churna-triphala.jpg"
  );
  const [uploading, setUploading] = useState(false);

  const [variants, setVariants] = useState<VariantRow[]>(
    initialProduct && initialProduct.variants.length > 0
      ? initialProduct.variants.map((v) => ({
          packSize: v.packSize,
          mrp: v.mrp !== null && v.mrp !== undefined ? String(v.mrp) : "",
          ptr: v.ptr !== null && v.ptr !== undefined ? String(v.ptr) : "",
          sku: v.sku,
        }))
      : [{ packSize: "100 g", mrp: "", ptr: "", sku: "" }]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const toggleDosha = (d: Dosha) => {
    setDoshas((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const toggleConcern = (c: ConcernSlug) => {
    setConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const updateVariant = (
    idx: number,
    key: keyof VariantRow,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row))
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads/image", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Upload failed.");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setError("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSaving(true);

    const payload = {
      name,
      hindiName,
      brandName,
      categoryId,
      dosageForm,
      doshas,
      concerns,
      prescriptionRequired,
      isActive,
      isBestSeller,
      isNewArrival,
      shortDescription,
      description,
      ingredients,
      benefits: benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      dosageUsage,
      precautions,
      images: [{ url: imageUrl, alt: name }],
      variants: variants
        .filter((v) => v.packSize.trim())
        .map((v) => ({
          packSize: v.packSize.trim(),
          mrp: v.mrp.trim() === "" ? null : Number(v.mrp),
          ptr: v.ptr.trim() === "" ? null : Number(v.ptr),
          sku: v.sku.trim() || undefined,
        })),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialProduct?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not save product.");
        return;
      }

      setSuccessMsg(
        mode === "create"
          ? "Product added to the live showcase!"
          : "Product updated on the live showcase!"
      );
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F5D3A] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#1F2A24]">
            {mode === "create" ? "Add Advertised Product" : `Edit: ${initialProduct?.name}`}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-4 py-3 text-sm text-[#C62828]"
          >
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-lg border border-[#2E7D32]/30 bg-[#F2F9F3] px-4 py-3 text-sm text-[#1F4129]">
            {successMsg}
          </div>
        )}

        {/* Section 1: Basic Info */}
        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            1. Basic Information & Classification
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-name"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Material Description (English){" "}
                <span className="text-[#C62828]">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Abhyarishta 225ml"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-hindi"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Material Description (Hindi)
              </label>
              <input
                id="prod-hindi"
                type="text"
                value={hindiName}
                onChange={(e) => setHindiName(e.target.value)}
                placeholder="e.g. अभयारिष्ट 225 मि. ली."
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-brand"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Brand / Manufacturer <span className="text-[#C62828]">*</span>
              </label>
              <input
                id="prod-brand"
                type="text"
                list="brand-suggestions"
                required
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Type or pick brand"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
              <datalist id="brand-suggestions">
                {existingBrands.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Category <span className="text-[#C62828]">*</span>
              </label>
              <select
                id="prod-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="prod-form"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Dosage Form
              </label>
              <input
                id="prod-form"
                type="text"
                list="form-suggestions"
                value={dosageForm}
                onChange={(e) => setDosageForm(e.target.value)}
                placeholder="e.g. Liquid, Tablet, Powder, Medicated Ghee"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
              <datalist id="form-suggestions">
                {ALL_PRODUCT_FORMS.map((f) => (
                  <option key={f} value={f} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
                Dosha Balance
              </span>
              <div className="mt-2 flex flex-wrap gap-3">
                {(["vata", "pitta", "kapha"] as Dosha[]).map((d) => (
                  <label
                    key={d}
                    className="flex cursor-pointer items-center gap-2 text-sm text-[#1F2A24]"
                  >
                    <input
                      type="checkbox"
                      checked={doshas.includes(d)}
                      onChange={() => toggleDosha(d)}
                      className="h-4 w-4 accent-[#2F5D3A]"
                    />
                    <span>{DOSHA_LABELS[d]}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
                Wellness Concerns
              </span>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {CONCERNS.map((c) => (
                  <label
                    key={c.slug}
                    className="flex cursor-pointer items-center gap-1.5 text-sm text-[#1F2A24]"
                  >
                    <input
                      type="checkbox"
                      checked={concerns.includes(c.slug)}
                      onChange={() => toggleConcern(c.slug)}
                      className="h-4 w-4 accent-[#2F5D3A]"
                    />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 border-t border-[#E3E6E0] pt-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#2F5D3A]"
              />
              <span>Visible on public website</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="h-4 w-4 accent-[#2F5D3A]"
              />
              <span>Signature Pick (Home page)</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="h-4 w-4 accent-[#2F5D3A]"
              />
              <span>New Formulation badge</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={prescriptionRequired}
                onChange={(e) => setPrescriptionRequired(e.target.checked)}
                className="h-4 w-4 accent-[#2F5D3A]"
              />
              <span>Rx / Practitioner advice recommended</span>
            </label>
          </div>
        </section>

        {/* Section 2: Promotional Details */}
        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            2. Promotional Copy & Ayurvedic Details
          </h2>

          <div>
            <label
              htmlFor="prod-short"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              Short Tagline / Summary
            </label>
            <input
              id="prod-short"
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-sentence summary shown on product cards"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-desc"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              Full Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Traditional background, preparation method, and purpose..."
              className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-ing"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Key Ingredients
              </label>
              <textarea
                id="prod-ing"
                rows={3}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="List herbs, botanical names, and composition..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-benefits"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Key Benefits (one bullet per line)
              </label>
              <textarea
                id="prod-benefits"
                rows={3}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder={"Supports restful sleep\nHelps balance Vata dosha"}
                className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-dosage"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Dosage & Usage
              </label>
              <textarea
                id="prod-dosage"
                rows={2}
                value={dosageUsage}
                onChange={(e) => setDosageUsage(e.target.value)}
                placeholder="Recommended traditional usage..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-prec"
                className="block text-sm font-medium text-[#1F2A24]"
              >
                Precautions
              </label>
              <textarea
                id="prod-prec"
                rows={2}
                value={precautions}
                onChange={(e) => setPrecautions(e.target.value)}
                placeholder="Any contraindications or safety notes..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Section 3: Pack Sizes & Optional MRP */}
        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
                3. Pack Sizes & Optional MRP Reference
              </h2>
              <p className="text-xs text-[#6B756F]">
                Leave MRP blank if you prefer not to show a price for that pack.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  { packSize: "", mrp: "", ptr: "", sku: "" },
                ])
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2F5D3A] px-3 py-1.5 text-xs font-semibold text-[#2F5D3A] hover:bg-[#FAFAF7]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Pack Size</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    required
                    value={v.packSize}
                    onChange={(e) =>
                      updateVariant(idx, "packSize", e.target.value)
                    }
                    placeholder="Pack Size (e.g. 225 ml)"
                    className="h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.mrp}
                    onChange={(e) => updateVariant(idx, "mrp", e.target.value)}
                    placeholder="MRP ₹ (e.g. 132)"
                    className="h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.ptr}
                    onChange={(e) => updateVariant(idx, "ptr", e.target.value)}
                    placeholder="PTR ₹ (admin)"
                    className="h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={v.sku}
                    onChange={(e) => updateVariant(idx, "sku", e.target.value)}
                    placeholder="Material Code (auto if empty)"
                    className="h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove pack size"
                      className="rounded p-2 text-[#6B756F] hover:text-[#C62828]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Image */}
        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            4. Product Image
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="aspect-square overflow-hidden rounded-lg border border-[#E3E6E0] bg-[#FAFAF7]">
              <img
                src={imageUrl}
                alt={name || "Product preview"}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4 md:col-span-2">
              <div>
                <label className="block text-sm font-medium text-[#1F2A24]">
                  Upload Image (JPG, PNG, WebP up to 1 MB)
                </label>
                <label className="mt-1.5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#2F5D3A] bg-white px-4 py-2 text-sm font-semibold text-[#2F5D3A] hover:bg-[#FAFAF7]">
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? "Uploading..." : "Choose File"}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label
                  htmlFor="prod-image-url"
                  className="block text-sm font-medium text-[#1F2A24]"
                >
                  Or Image URL
                </label>
                <input
                  id="prod-image-url"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
                  Quick Pick Studio Photos
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        imageUrl === preset.url
                          ? "border-[#2F5D3A] bg-[#2F5D3A] text-white"
                          : "border-[#E3E6E0] bg-[#FAFAF7] text-[#1F2A24] hover:border-[#2F5D3A]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/admin/products"
            className="inline-flex min-h-[46px] items-center rounded-lg border border-[#E3E6E0] bg-white px-5 py-2.5 text-sm font-medium text-[#1F2A24]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4129] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>
              {saving
                ? "Saving..."
                : mode === "create"
                  ? "Publish Product"
                  : "Save Changes"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
