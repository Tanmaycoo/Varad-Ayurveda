"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { CONCERNS } from "@/data/categories";
import { filterAndSortProducts } from "@/lib/catalog";
import type { Category, Dosha, Product, StoreInfo } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";
import { useLanguage } from "@/context/LanguageContext";
import {
  translateCategoryName,
  translateDoshaLabel,
  translateFormLabel,
} from "@/lib/i18n";

interface ShopCatalogProps {
  products: Product[];
  categories: Category[];
  storeInfo: StoreInfo;
  initialQuery?: string;
  initialCategory?: string;
  initialConcern?: string;
  initialSort?: "featured" | "newest" | "name_asc" | "mrp_asc" | "mrp_desc";
  lockCategory?: boolean;
  heading: string;
  subheading?: string;
}

const ALL_DOSHAS: Dosha[] = ["vata", "pitta", "kapha"];
const PAGE_SIZE = 24;

export function ShopCatalog({
  products,
  categories,
  storeInfo,
  initialQuery = "",
  initialCategory = "",
  initialConcern = "",
  initialSort = "featured",
  lockCategory = false,
  heading,
  subheading,
}: ShopCatalogProps) {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedConcern, setSelectedConcern] = useState(initialConcern);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedDoshas, setSelectedDoshas] = useState<Dosha[]>([]);
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [sort, setSort] = useState<
    "featured" | "newest" | "name_asc" | "mrp_asc" | "mrp_desc"
  >(initialSort);
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const allForms = useMemo(
    () =>
      Array.from(
        new Set(products.map((p) => p.dosageForm || p.form).filter(Boolean))
      ).sort(),
    [products]
  );

  const hasDoshas = useMemo(
    () => products.some((p) => p.doshas.length > 0),
    [products]
  );
  const hasConcerns = useMemo(
    () => products.some((p) => p.concerns.length > 0),
    [products]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        q: searchQuery,
        category: selectedCategory || undefined,
        concern: selectedConcern || undefined,
        brands: selectedBrands,
        doshas: selectedDoshas,
        forms: selectedForms,
        sort,
      }),
    [
      products,
      searchQuery,
      selectedCategory,
      selectedConcern,
      selectedBrands,
      selectedDoshas,
      selectedForms,
      sort,
    ]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(
    () =>
      filteredProducts.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
      ),
    [filteredProducts, safePage]
  );

  const toggleItem = <T extends string>(
    value: T,
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setPage(1);
    setter(
      list.includes(value) ? list.filter((i) => i !== value) : [...list, value]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    if (!lockCategory) setSelectedCategory("");
    setSelectedConcern("");
    setSelectedBrands([]);
    setSelectedDoshas([]);
    setSelectedForms([]);
    setSort("featured");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    (!lockCategory && Boolean(selectedCategory)) ||
    Boolean(selectedConcern) ||
    selectedBrands.length > 0 ||
    selectedDoshas.length > 0 ||
    selectedForms.length > 0;

  const filterPanelContent = (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="catalog-filter-search"
          className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]"
        >
          {t.shop.searchLabel}
        </label>
        <input
          id="catalog-filter-search"
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setPage(1);
          }}
          placeholder={t.shop.searchPlaceholder}
          className="mt-2 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
        />
      </div>

      {!lockCategory && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
            {t.shop.categoryLabel} ({categories.length})
          </h3>
          <div className="mt-2.5 max-h-64 space-y-1 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("");
                setPage(1);
              }}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition ${
                selectedCategory === ""
                  ? "bg-[#2F5D3A] text-white"
                  : "text-[#1F2A24] hover:bg-[#FAFAF7]"
              }`}
            >
              {t.shop.allCategoriesCount(categories.length)}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setPage(1);
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition ${
                  selectedCategory === cat.slug
                    ? "bg-[#2F5D3A] font-medium text-white"
                    : "text-[#1F2A24] hover:bg-[#FAFAF7]"
                }`}
              >
                <span className="truncate">
                  {translateCategoryName(cat.name, cat.slug, lang)}
                </span>
                {typeof cat.productCount === "number" && (
                  <span className="ml-1 opacity-75">({cat.productCount})</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {hasConcerns && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
            {lang === "mr" ? "आरोग्य गरज" : "Wellness Concern"}
          </h3>
          <select
            aria-label={
              lang === "mr"
                ? "आरोग्य गरजेनुसार फिल्टर करा"
                : "Filter by wellness concern"
            }
            value={selectedConcern}
            onChange={(e) => {
              setSelectedConcern(e.target.value);
              setPage(1);
            }}
            className="mt-2 h-10 w-full rounded-lg border border-[#E3E6E0] bg-white px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
          >
            <option value="">{lang === "mr" ? "सर्व प्रकार" : "All Concerns"}</option>
            {CONCERNS.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {hasDoshas && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
            {t.shop.doshaLabel}
          </h3>
          <div className="mt-2.5 space-y-2">
            {ALL_DOSHAS.map((dosha) => (
              <label
                key={dosha}
                className="flex min-h-[32px] cursor-pointer items-center gap-2.5 text-sm text-[#1F2A24]"
              >
                <input
                  type="checkbox"
                  checked={selectedDoshas.includes(dosha)}
                  onChange={() =>
                    toggleItem(dosha, selectedDoshas, setSelectedDoshas)
                  }
                  className="h-4 w-4 rounded border-[#E3E6E0] accent-[#2F5D3A]"
                />
                <span>{translateDoshaLabel(dosha, lang)}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {allForms.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
            {t.shop.dosageFormLabel}
          </h3>
          <div className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-1">
            {allForms.map((form) => (
              <label
                key={form}
                className="flex min-h-[28px] cursor-pointer items-center gap-2.5 text-xs text-[#1F2A24]"
              >
                <input
                  type="checkbox"
                  checked={selectedForms.includes(form)}
                  onChange={() =>
                    toggleItem(form, selectedForms, setSelectedForms)
                  }
                  className="h-4 w-4 rounded border-[#E3E6E0] accent-[#2F5D3A]"
                />
                <span>{translateFormLabel(form, lang)}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {allBrands.length > 1 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
            {t.shop.brandLabel}
          </h3>
          <div className="mt-2.5 space-y-2">
            {allBrands.map((brand) => (
              <label
                key={brand}
                className="flex min-h-[28px] cursor-pointer items-center gap-2.5 text-xs text-[#1F2A24]"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() =>
                    toggleItem(brand, selectedBrands, setSelectedBrands)
                  }
                  className="h-4 w-4 rounded border-[#E3E6E0] accent-[#2F5D3A]"
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="min-h-[44px] w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 py-2 text-sm font-medium text-[#1F2A24] transition hover:border-[#2F5D3A]"
        >
          {t.shop.clearAllFilters}
        </button>
      )}
    </div>
  );

  const rangeStart = filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredProducts.length);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="border-b border-[#E3E6E0] pb-6">
        <nav aria-label="Breadcrumb" className="text-xs text-[#6B756F]">
          <Link href="/" className="hover:text-[#2F5D3A]">
            {t.common.home}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#1F2A24]">{heading}</span>
        </nav>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#1F2A24] sm:text-4xl">
          {heading}
        </h1>
        {subheading && (
          <p className="mt-1.5 text-sm text-[#6B756F]">{subheading}</p>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="rounded-lg border border-[#E3E6E0] bg-white p-5">
            <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
              {t.shop.browseFilters}
            </h2>
            <div className="mt-5">{filterPanelContent}</div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E3E6E0] bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm font-medium text-[#1F2A24] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#2F5D3A]" />
                <span>{t.shop.filtersBtn}</span>
              </button>
              <p className="text-sm text-[#6B756F]">
                {filteredProducts.length === 0
                  ? t.shop.showingZero(products.length)
                  : t.shop.showingRange(
                      rangeStart,
                      rangeEnd,
                      filteredProducts.length,
                      products.length
                    )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-[#6B756F]">
                {t.shop.sortLabel}:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as typeof sort);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
              >
                <option value="featured">{t.shop.sortOptions.featured}</option>
                <option value="name_asc">{t.shop.sortOptions.name_asc}</option>
                {storeInfo.showMrp && (
                  <>
                    <option value="mrp_asc">
                      {t.shop.sortOptions.mrp_asc}
                    </option>
                    <option value="mrp_desc">
                      {t.shop.sortOptions.mrp_desc}
                    </option>
                  </>
                )}
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-[#E3E6E0] bg-white p-12 text-center">
              <p className="font-serif text-2xl font-semibold text-[#1F2A24]">
                {t.shop.noMatchTitle}
              </p>
              <p className="mt-2 text-sm text-[#6B756F]">
                {t.shop.noMatchDesc}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#2F5D3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1F4129]"
              >
                {t.shop.clearAllFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    storeInfo={storeInfo}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E3E6E0] bg-white px-4 py-3 text-sm">
                  <span className="text-xs text-[#6B756F]">
                    {t.shop.pageOf(safePage, totalPages)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 py-1.5 text-xs font-semibold text-[#1F2A24] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>{t.shop.previous}</span>
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 py-1.5 text-xs font-semibold text-[#1F2A24] disabled:opacity-40"
                    >
                      <span>{t.shop.next}</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.shop.browseFilters}
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#E3E6E0] pb-3">
              <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
                {t.shop.browseFilters}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t.shop.closeFilters}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#6B756F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanelContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 min-h-[44px] w-full rounded-lg bg-[#2F5D3A] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {lang === "mr"
                ? `${filteredProducts.length} उत्पादने पहा`
                : `Show ${filteredProducts.length} Results`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
