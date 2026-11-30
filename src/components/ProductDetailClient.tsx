"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  X,
  ZoomIn,
} from "lucide-react";
import { buildProductEnquiryUrl, formatINR } from "@/lib/whatsapp";
import type { Product, StoreInfo } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";
import { useLanguage } from "@/context/LanguageContext";
import {
  localizeStoreInfo,
  translateCategoryName,
  translateDoshaLabel,
  translateFormLabel,
} from "@/lib/i18n";

type DetailTab =
  | "description"
  | "ingredients"
  | "benefits"
  | "dosage"
  | "precautions";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  storeInfo: StoreInfo;
}

export function ProductDetailClient({
  product,
  relatedProducts,
  storeInfo,
}: ProductDetailClientProps) {
  const { lang, t } = useLanguage();
  const localizedStore = localizeStoreInfo(storeInfo, lang);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const activeImage = product.images[activeImageIdx] ?? product.images[0];

  const displayCategory = translateCategoryName(
    product.categoryName,
    product.categorySlug,
    lang
  );
  const displayForm = translateFormLabel(
    product.dosageForm || product.form,
    lang
  );

  const enquiryUrl = buildProductEnquiryUrl({
    whatsappNumber: localizedStore.whatsappNumber,
    storeName: localizedStore.name,
    productName:
      lang === "mr" && product.hindiName
        ? `${product.hindiName} (${product.name})`
        : product.name,
    packSize: activeVariant?.packSize,
    sku: activeVariant?.sku,
    lang,
  });

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "description", label: t.product.tabs.description },
    { id: "ingredients", label: t.product.tabs.ingredients },
    { id: "benefits", label: t.product.tabs.benefits },
    { id: "dosage", label: t.product.tabs.dosage },
    { id: "precautions", label: t.product.tabs.precautions },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#6B756F]">
        <Link href="/" className="hover:text-[#2F5D3A]">
          {t.common.home}
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/category/${product.categorySlug}`}
          className="hover:text-[#2F5D3A]"
        >
          {displayCategory}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#1F2A24]">
          {lang === "mr" && product.hindiName ? product.hindiName : product.name}
        </span>
      </nav>

      {/* Main Two-Column Showcase */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl border border-[#E3E6E0] bg-white">
            <img
              src={activeImage?.url}
              alt={activeImage?.alt || product.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E3E6E0] bg-white/90 text-[#1F2A24] shadow-sm transition hover:bg-white"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 bg-white transition ${
                    idx === activeImageIdx
                      ? "border-[#2F5D3A]"
                      : "border-[#E3E6E0] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Enquiry */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[#2F5D3A]">
              {product.brand}
            </span>
            <span className="text-[#E3E6E0]">•</span>
            <span className="rounded-full bg-[#FAFAF7] px-2.5 py-0.5 font-medium text-[#1F2A24] ring-1 ring-[#E3E6E0]">
              {displayForm}
            </span>
            {product.doshas.map((d) => (
              <span
                key={d}
                className="rounded-full bg-[#2F5D3A]/10 px-2.5 py-0.5 font-medium text-[#2F5D3A]"
              >
                {translateDoshaLabel(d, lang)}
              </span>
            ))}
          </div>

          <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#1F2A24] sm:text-4xl">
            {lang === "mr" && product.hindiName
              ? product.hindiName
              : product.name}
          </h1>

          {lang === "mr" ? (
            <p className="mt-1 text-lg font-medium text-[#2F5D3A]">
              {product.name}
            </p>
          ) : (
            product.hindiName && (
              <p className="mt-1 text-lg font-medium text-[#2F5D3A]">
                {product.hindiName}
              </p>
            )
          )}

          <p className="mt-3 text-sm leading-relaxed text-[#6B756F] sm:text-base">
            {product.shortDescription}
          </p>

          {/* Optional Reference MRP */}
          {localizedStore.showMrp &&
            activeVariant?.mrp !== null &&
            activeVariant?.mrp !== undefined && (
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-[#E3E6E0] py-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
                  {t.product.referenceMrpLabel}
                </span>
                <span className="text-2xl font-bold text-[#1F2A24]">
                  {formatINR(activeVariant.mrp)}
                </span>
                <span className="text-xs text-[#6B756F]">
                  {t.product.mrpNote}
                </span>
              </div>
            )}

          {/* Available Pack Sizes */}
          {product.variants.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1F2A24]">
                  {t.common.packSize}: {activeVariant?.packSize}
                </span>
                {activeVariant?.sku && (
                  <span className="font-mono text-xs text-[#6B756F]">
                    {t.product.materialCodeLabel}: {activeVariant.sku}
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition ${
                        isSelected
                          ? "border-[#2F5D3A] bg-[#2F5D3A] text-white"
                          : "border-[#E3E6E0] bg-white text-[#1F2A24] hover:border-[#2F5D3A]"
                      }`}
                    >
                      <span>{variant.packSize}</span>
                      {localizedStore.showMrp && variant.mrp !== null && (
                        <span className="ml-1.5 text-xs opacity-85">
                          ({formatINR(variant.mrp)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dispensary & Prescription Guidance Box */}
          <div className="mt-5 space-y-2.5 rounded-lg border border-[#E3E6E0] bg-white p-4 text-sm">
            {product.prescriptionRequired ? (
              <p className="flex items-start gap-2 text-xs font-medium text-[#9A5B00]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E08A00]" />
                <span>
                  {lang === "mr"
                    ? "वैद्यांचा सल्ला आवश्यक — चौकशी करताना आमच्या वैद्यांशी सल्लामसलत करा किंवा WhatsApp वर प्रिस्क्रिप्शन पाठवा."
                    : "Practitioner advice recommended — consult our Vaidya or share your prescription on WhatsApp when enquiring."}
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-2 text-xs text-[#2E7D32]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t.product.guidanceBody}</span>
              </p>
            )}

            <div className="flex items-start gap-2 border-t border-[#E3E6E0] pt-2.5 text-xs text-[#6B756F]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <span>
                {lang === "mr" ? (
                  <>
                    <strong className="text-[#1F2A24]">
                      {localizedStore.name}
                    </strong>{" "}
                    ({localizedStore.address} • {localizedStore.hours}) येथे उपलब्ध.
                  </>
                ) : (
                  <>
                    Available at{" "}
                    <strong className="text-[#1F2A24]">
                      {localizedStore.name}
                    </strong>{" "}
                    ({localizedStore.address} • {localizedStore.hours}).
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Showcase Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#2F5D3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1F4129]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.common.enquireWhatsapp}</span>
            </a>

            <a
              href={`tel:${localizedStore.phone.replace(/\s+/g, "")}`}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#2F5D3A] bg-white px-5 py-3 text-sm font-semibold text-[#2F5D3A] transition hover:bg-[#FAFAF7]"
            >
              <Phone className="h-4 w-4" />
              <span>
                {t.common.callStore} ({localizedStore.phone})
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Product Information Tabs */}
      <section className="mt-12 rounded-xl border border-[#E3E6E0] bg-white">
        <div
          role="tablist"
          aria-label="Product details"
          className="flex overflow-x-auto border-b border-[#E3E6E0]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] whitespace-nowrap border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "border-[#2F5D3A] text-[#2F5D3A]"
                    : "border-transparent text-[#6B756F] hover:text-[#1F2A24]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 text-sm leading-relaxed text-[#1F2A24] sm:text-base">
          {activeTab === "description" && (
            <p>{product.description || product.shortDescription}</p>
          )}
          {activeTab === "ingredients" && (
            <p>{product.ingredients || t.product.notAvailable}</p>
          )}
          {activeTab === "benefits" && (
            <ul className="space-y-2.5">
              {product.benefits.length > 0 ? (
                product.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D32]" />
                    <span>{b}</span>
                  </li>
                ))
              ) : (
                <li>{t.product.notAvailable}</li>
              )}
            </ul>
          )}
          {activeTab === "dosage" && (
            <p>{product.dosageUsage || t.product.notAvailable}</p>
          )}
          {activeTab === "precautions" && (
            <div className="flex items-start gap-3 rounded-lg bg-[#FFFBF2] p-4 text-[#7C4A00]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E08A00]" />
              <p>
                {product.precautions || localizedStore.medicalDisclaimer}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Medical Disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#E3E6E0] bg-white p-4 text-xs leading-relaxed text-[#6B756F]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C8963E]" />
        <p>
          <strong className="text-[#1F2A24]">
            {t.common.medicalDisclaimerLabel}:
          </strong>{" "}
          {localizedStore.medicalDisclaimer}
        </p>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-bold text-[#1F2A24] sm:text-3xl">
            {t.product.relatedTitle}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                storeInfo={storeInfo}
              />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox */}
      {isZoomOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1F2A24] shadow"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              className="max-h-[85vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
