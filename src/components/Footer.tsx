"use client";

import React from "react";
import Link from "next/link";
import {
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
} from "lucide-react";
import type { Category, StoreInfo } from "@/types/store";
import { buildGeneralEnquiryUrl } from "@/lib/whatsapp";
import { useLanguage } from "@/context/LanguageContext";
import { translateCategoryName } from "@/lib/i18n";

interface FooterProps {
  storeInfo: StoreInfo;
  categories: Category[];
}

export function Footer({ storeInfo, categories }: FooterProps) {
  const { lang, t } = useLanguage();
  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name,
    lang
  );

  return (
    <footer className="mt-16 border-t border-[#E3E6E0] bg-[#1F4129] text-white/90">
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8963E] text-[#1F2A24]">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="font-serif text-xl font-bold text-white">
                {storeInfo.name}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {storeInfo.heroSubtitle}
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              {t.footer.classicalHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-[#C8963E]"
                  >
                    {translateCategoryName(cat.name, cat.slug, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              {t.footer.dispensaryHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/shop" className="hover:text-[#C8963E]">
                  {t.common.allProducts}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#C8963E]">
                  {t.common.about}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#C8963E]">
                  {t.common.faq}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C8963E]">
                  {t.common.contact}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#C8963E]">
                  {t.common.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#C8963E]">
                  {t.common.terms}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              {t.footer.visitHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8963E]" />
                <span>{storeInfo.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#C8963E]" />
                <span>{storeInfo.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#C8963E]" />
                <span>{storeInfo.email}</span>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#C8963E] hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {t.common.whatsappDirect} ({storeInfo.hours})
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="mt-10 rounded-lg border border-white/15 bg-black/15 p-4 text-xs leading-relaxed text-white/80">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C8963E]" />
            <div>
              <p className="font-semibold text-white">
                {t.common.medicalDisclaimerLabel}
              </p>
              <p className="mt-1">{storeInfo.medicalDisclaimer}</p>
              <p className="mt-2 text-white/70">
                {t.footer.ayushShort}: {storeInfo.ayushLicense} &nbsp;|&nbsp;{" "}
                {t.footer.gstinShort}: {storeInfo.gstin}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/65 sm:flex-row">
          <p>{t.footer.rights(new Date().getFullYear(), storeInfo.name)}</p>
          <Link href="/admin" className="text-white/60 hover:text-[#C8963E]">
            {t.footer.adminLogin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
