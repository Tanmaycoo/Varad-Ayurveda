import React from "react";
import { getStoreInfo } from "@/lib/storefront-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDictionary, localizeStoreInfo } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const [rawStoreInfo, lang] = await Promise.all([
    getStoreInfo(),
    getServerLang(),
  ]);
  const storeInfo = localizeStoreInfo(rawStoreInfo, lang);
  const t = getDictionary(lang);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2F5D3A]">
        {t.terms.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-[#1F2A24]">
        {t.terms.title}
      </h1>
      <p className="mt-1 text-xs text-[#6B756F]">
        {storeInfo.name} • {t.terms.updated}
      </p>
      <div className="mt-6 space-y-5 rounded-xl border border-[#E3E6E0] bg-white p-6 text-sm leading-relaxed text-[#6B756F]">
        <p className="font-medium text-[#1F2A24]">
          {storeInfo.medicalDisclaimer}
        </p>
        {t.terms.sections.map((section) => (
          <div key={section.title}>
            <h2 className="font-semibold text-[#1F2A24]">{section.title}</h2>
            <p className="mt-1">{section.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
