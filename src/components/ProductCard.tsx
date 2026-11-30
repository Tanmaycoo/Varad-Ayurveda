"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import type { Product, StoreInfo } from "@/types/store";
import { buildProductEnquiryUrl, formatINR } from "@/lib/whatsapp";
import { useLanguage } from "@/context/LanguageContext";
import {
  localizeStoreInfo,
  translateCategoryName,
  translateFormLabel,
} from "@/lib/i18n";

interface ProductCardProps {
  product: Product;
  storeInfo: StoreInfo;
}

export function ProductCard({ product, storeInfo }: ProductCardProps) {
  const { lang, t } = useLanguage();
  const localizedStore = localizeStoreInfo(storeInfo, lang);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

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

  const displayCategory = translateCategoryName(
    product.categoryName,
    product.categorySlug,
    lang
  );
  const displayForm = translateFormLabel(
    product.dosageForm || product.form,
    lang
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E3E6E0] bg-white transition hover:shadow-md">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-[#FAFAF7]"
      >
        <img
          src={product.images[0]?.url}
          alt={product.images[0]?.alt || product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />

        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          <span className="inline-flex w-fit items-center rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#2F5D3A] shadow-sm">
            {displayCategory}
          </span>
        </div>

        {activeVariant?.sku && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#1F4129]/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-white">
            {activeVariant.sku}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B756F]">
          <span className="truncate font-medium text-[#2F5D3A]">
            {product.brand}
          </span>
          <span className="truncate">{displayForm}</span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#1F2A24] hover:text-[#2F5D3A]"
        >
          {lang === "mr" && product.hindiName
            ? product.hindiName
            : product.name}
        </Link>

        {lang === "mr" ? (
          <p className="mt-0.5 line-clamp-1 text-xs text-[#6B756F]">
            {product.name}
          </p>
        ) : (
          product.hindiName && (
            <p className="mt-0.5 line-clamp-1 text-xs text-[#6B756F]">
              {product.hindiName}
            </p>
          )
        )}

        {/* Pack size pills */}
        {product.variants.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const isSelected = variant.id === activeVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-[#2F5D3A] bg-[#2F5D3A] text-white"
                      : "border-[#E3E6E0] bg-[#FAFAF7] text-[#1F2A24] hover:border-[#2F5D3A]"
                  }`}
                >
                  {variant.packSize}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-auto pt-3.5">
          {localizedStore.showMrp &&
            activeVariant?.mrp !== null &&
            activeVariant?.mrp !== undefined && (
              <p className="mb-2.5 text-sm font-semibold text-[#1F2A24]">
                <span className="text-xs font-normal text-[#6B756F]">
                  {t.product.cardMrpLabel}:{" "}
                </span>
                {formatINR(activeVariant.mrp)}
              </p>
            )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/product/${product.slug}`}
              className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-2.5 py-2 text-xs font-semibold text-[#1F2A24] transition hover:border-[#2F5D3A] hover:bg-white"
            >
              <span>{t.product.cardDetails}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={enquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#2F5D3A] px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1F4129]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{t.product.cardEnquire}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
