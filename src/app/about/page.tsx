import React from "react";
import Link from "next/link";
import { Leaf, MessageCircle, ShieldCheck } from "lucide-react";
import { getStoreInfo } from "@/lib/storefront-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDictionary, localizeStoreInfo } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [rawStoreInfo, lang] = await Promise.all([
    getStoreInfo(),
    getServerLang(),
  ]);
  const storeInfo = localizeStoreInfo(rawStoreInfo, lang);
  const t = getDictionary(lang);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2F5D3A]">
        {t.about.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-[#1F2A24]">
        {t.about.title} — {storeInfo.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#6B756F]">
        {t.about.subtitle}
      </p>

      <div className="mt-8 space-y-3 rounded-xl border border-[#E3E6E0] bg-white p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#1F2A24]">
          {t.about.storyTitle}
        </h2>
        {t.about.storyParagraphs.map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-[#6B756F]">
            {para}
          </p>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <Leaf className="h-6 w-6 text-[#2F5D3A]" />
          <h3 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            {t.about.standards[0].title}
          </h3>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            {t.about.standards[0].detail}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <ShieldCheck className="h-6 w-6 text-[#2F5D3A]" />
          <h3 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            {t.about.standards[1].title}
          </h3>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            {t.about.standards[1].detail}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <MessageCircle className="h-6 w-6 text-[#2F5D3A]" />
          <h3 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            {t.about.standards[2].title}
          </h3>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            {t.about.standards[2].detail}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1F2A24]">
            {t.about.visitTitle}
          </h2>
          <p className="mt-1 text-sm text-[#6B756F]">
            {storeInfo.address} • {t.about.visitBody}
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-[#2F5D3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4129]"
        >
          {t.about.browseBtn}
        </Link>
      </div>
    </div>
  );
}
