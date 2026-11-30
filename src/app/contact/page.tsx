import React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getStoreInfo } from "@/lib/storefront-data";
import { buildGeneralEnquiryUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const storeInfo = await getStoreInfo();
  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl font-bold text-[#1F2A24]">
        Visit & Contact Our Dispensary
      </h1>
      <p className="mt-2 text-sm text-[#6B756F]">
        Questions about classical formulations, pack sizes, or practitioner guidance? Visit our store or message us directly on WhatsApp.
      </p>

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
            <p>AYUSH / Drug Licence: {storeInfo.ayushLicense}</p>
            <p className="mt-1">GSTIN: {storeInfo.gstin}</p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#2F5D3A]/20 bg-[#2F5D3A] p-6 text-white">
          <div>
            <MessageCircle className="h-8 w-8 text-[#C8963E]" />
            <h2 className="mt-3 font-serif text-2xl font-semibold">
              Direct WhatsApp Enquiry
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              This website showcases our complete Ayurvedic catalog. For availability, herbal recommendations, or store pickup/enquiry, chat directly with our dispensary team on WhatsApp.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#C8963E] px-5 py-3 text-sm font-bold text-[#1F2A24] transition hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Enquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
