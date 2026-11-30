import React from "react";
import Link from "next/link";
import { getServerLang } from "@/lib/i18n-server";
import { getDictionary, localizeStoreInfo } from "@/lib/i18n";
import { getStoreInfo } from "@/lib/storefront-data";
import { buildGeneralEnquiryUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const [rawStoreInfo, lang] = await Promise.all([
    getStoreInfo(),
    getServerLang(),
  ]);
  const storeInfo = localizeStoreInfo(rawStoreInfo, lang);
  const t = getDictionary(lang);
  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name,
    lang
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2F5D3A]">
        {t.faq.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-[#1F2A24]">
        {t.faq.title}
      </h1>
      <p className="mt-2 text-sm text-[#6B756F]">{t.faq.subtitle}</p>
      <div className="mt-8 space-y-4">
        {t.faq.items.map((item) => (
          <div
            key={item.question}
            className="rounded-xl border border-[#E3E6E0] bg-white p-5"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
              {item.question}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B756F]">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E3E6E0] bg-white p-5">
        <div>
          <p className="font-semibold text-[#1F2A24]">
            {t.faq.stillQuestionsTitle}
          </p>
          <p className="text-xs text-[#6B756F]">{t.faq.stillQuestionsDesc}</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#2F5D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F4129]"
          >
            {t.common.enquireWhatsapp}
          </a>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[#2F5D3A] hover:underline"
          >
            {t.common.exploreCatalog} →
          </Link>
        </div>
      </div>
    </div>
  );
}
