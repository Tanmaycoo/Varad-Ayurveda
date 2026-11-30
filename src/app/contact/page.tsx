import React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getStoreInfo } from "@/lib/storefront-data";
import { buildGeneralEnquiryUrl } from "@/lib/whatsapp";
import { getServerLang } from "@/lib/i18n-server";
import { getDictionary, localizeStoreInfo } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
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
    <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2F5D3A]">
        {t.contact.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-[#1F2A24]">
        {t.contact.title}
      </h1>
      <p className="mt-2 text-sm text-[#6B756F]">{t.contact.subtitle}</p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#1F2A24]">
            {storeInfo.name}
          </h2>
          <div className="space-y-3 text-sm text-[#1F2A24]">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <span>{storeInfo.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <a
                href={`tel:${storeInfo.phone.replace(/\s+/g, "")}`}
                className="hover:text-[#2F5D3A]"
              >
                {storeInfo.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <span>{storeInfo.email}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <span>{storeInfo.hours}</span>
            </p>
          </div>
          <div className="border-t border-[#E3E6E0] pt-4 text-xs text-[#6B756F]">
            <p>
              {t.common.ayushLicense}: {storeInfo.ayushLicense}
            </p>
            <p className="mt-1">
              {t.common.gstin}: {storeInfo.gstin}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#2F5D3A]/20 bg-[#2F5D3A] p-6 text-white">
          <div>
            <MessageCircle className="h-8 w-8 text-[#C8963E]" />
            <h2 className="mt-3 font-serif text-2xl font-semibold">
              {t.contact.whatsappTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              {t.contact.whatsappDesc}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#C8963E] px-5 py-3 text-sm font-bold text-[#1F2A24] transition hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.contact.whatsappBtn}</span>
          </a>
        </div>
      </div>

      <p className="mt-6 rounded-xl border border-[#E3E6E0] bg-white p-4 text-xs leading-relaxed text-[#6B756F]">
        {t.contact.guidanceNote}
      </p>
    </div>
  );
}
