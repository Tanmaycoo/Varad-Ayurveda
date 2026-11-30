"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Leaf, Menu, MessageCircle, Phone, Search, X } from "lucide-react";
import type { Category, StoreInfo } from "@/types/store";
import { buildGeneralEnquiryUrl, formatINR } from "@/lib/whatsapp";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategoryName } from "@/lib/i18n";

interface SuggestItem {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  categoryName: string;
  brand: string;
  sku: string;
  mrp: number | null;
  imageUrl: string;
}

interface NavbarProps {
  storeInfo: StoreInfo;
  categories: Category[];
}

export function Navbar({ storeInfo, categories }: NavbarProps) {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const blurTimer = useRef<number | null>(null);

  const navLinks = useMemo(() => {
    const topCats = categories.slice(0, 6).map((c) => ({
      href: `/category/${c.slug}`,
      label: translateCategoryName(c.name, c.slug, lang),
    }));
    return [
      { href: "/", label: t.common.home },
      { href: "/shop", label: t.common.allProducts },
      ...topCats,
      { href: "/about", label: t.common.about },
      { href: "/contact", label: t.common.contact },
    ];
  }, [categories, lang, t]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products/suggest?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(Array.isArray(data.items) ? data.items : []);
        }
      } catch {
        // Ignore abort errors
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name,
    lang
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E6E0] bg-white/95 backdrop-blur-sm">
      {/* Top Info Bar */}
      <div className="bg-[#1F4129] px-4 py-1.5 text-xs text-white/95">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-[#C8963E]" />
            <span>{storeInfo.tagline}</span>
          </p>
          <a
            href={`tel:${storeInfo.phone.replace(/\s+/g, "")}`}
            className="hidden items-center gap-1.5 hover:text-[#C8963E] sm:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>
              {t.common.callStore}: {storeInfo.phone}
            </span>
          </a>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[#1F2A24] hover:bg-[#FAFAF7] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2F5D3A] text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <span className="block font-serif text-xl font-bold leading-tight text-[#1F2A24]">
                {storeInfo.name}
              </span>
              <span className="hidden text-[11px] tracking-wide text-[#6B756F] sm:block">
                {lang === "mr"
                  ? "पारंपरिक आयुर्वेदिक औषधालय"
                  : "Classical Ayurvedic Dispensary"}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Search */}
        <div className="relative hidden max-w-md flex-1 md:block">
          <form onSubmit={handleSearchSubmit} role="search">
            <label htmlFor="desktop-search" className="sr-only">
              {t.nav.searchPlaceholder}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B756F]" />
              <input
                id="desktop-search"
                type="search"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim().length < 2) {
                    setSuggestions([]);
                  }
                }}
                onFocus={() => {
                  if (blurTimer.current) window.clearTimeout(blurTimer.current);
                  setSearchFocused(true);
                }}
                onBlur={() => {
                  blurTimer.current = window.setTimeout(
                    () => setSearchFocused(false),
                    180
                  );
                }}
                placeholder={t.nav.searchPlaceholder}
                className="h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] pl-10 pr-4 text-sm text-[#1F2A24] placeholder:text-[#6B756F] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          {searchFocused && query.trim().length >= 2 && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-[#E3E6E0] bg-white shadow-lg">
              <ul className="divide-y divide-[#E3E6E0]">
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-[#FAFAF7]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-10 w-10 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#1F2A24]">
                          {lang === "mr" && item.hindiName
                            ? `${item.hindiName} (${item.name})`
                            : item.name}
                        </p>
                        <p className="truncate text-xs text-[#6B756F]">
                          {item.hindiName && lang !== "mr"
                            ? `${item.hindiName} • `
                            : ""}
                          {item.categoryName} • {item.sku}
                        </p>
                      </div>
                      {storeInfo.showMrp && item.mrp !== null && (
                        <span className="text-xs font-semibold text-[#2F5D3A]">
                          {t.product.cardMrpLabel} {formatINR(item.mrp)}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/shop?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setSearchFocused(false)}
                className="block border-t border-[#E3E6E0] bg-[#FAFAF7] px-3.5 py-2 text-center text-xs font-medium text-[#2F5D3A] hover:underline"
              >
                {t.nav.viewAllResults}: &ldquo;{query.trim()}&rdquo;
              </Link>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label={t.nav.searchPlaceholder}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[#1F2A24] hover:bg-[#FAFAF7] md:hidden"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label={t.common.langToggleAria}
            className="inline-flex h-10 items-center rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-0.5 text-xs font-semibold"
          >
            <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-[#6B756F] sm:block" />
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`rounded-md px-2 py-1.5 transition ${
                lang === "en"
                  ? "bg-[#2F5D3A] text-white"
                  : "text-[#1F2A24] hover:text-[#2F5D3A]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("mr")}
              aria-pressed={lang === "mr"}
              className={`rounded-md px-2 py-1.5 transition ${
                lang === "mr"
                  ? "bg-[#2F5D3A] text-white"
                  : "text-[#1F2A24] hover:text-[#2F5D3A]"
              }`}
            >
              मराठी
            </button>
          </div>

          <Link
            href="/contact"
            className="hidden min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#1F2A24] transition hover:bg-[#FAFAF7] lg:inline-flex"
          >
            {t.common.visitStore}
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#1F4129]"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.enquireWhatsapp}</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-[#E3E6E0] bg-white px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="h-11 flex-1 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#2F5D3A] px-4 text-sm font-medium text-white"
            >
              {lang === "mr" ? "शोधा" : "Go"}
            </button>
          </form>
        </div>
      )}

      {/* Desktop Category Nav */}
      <nav
        aria-label="Primary categories"
        className="hidden border-t border-[#E3E6E0] bg-[#FAFAF7] md:block"
      >
        <ul className="mx-auto flex max-w-[1200px] items-center gap-1 overflow-x-auto px-4">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap px-3 text-sm font-medium text-[#1F2A24] transition hover:text-[#2F5D3A]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E3E6E0] bg-white px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#1F2A24] hover:bg-[#FAFAF7]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
