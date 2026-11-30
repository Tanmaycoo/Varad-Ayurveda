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

interface FooterProps {
  storeInfo: StoreInfo;
  categories: Category[];
}

export function Footer({ storeInfo, categories }: FooterProps) {
  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name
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
              Classical Ayurvedic churnas, vatis, ghritas, fermented arishtas, and cold-infused tailas. Browse our formulations and connect on WhatsApp or visit our dispensary.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              Formulations
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-[#C8963E]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              Dispensary Info
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/shop" className="hover:text-[#C8963E]">
                  Product Catalog
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#C8963E]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#C8963E]">
                  FAQ & Consultation Info
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C8963E]">
                  Store Location & Hours
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#C8963E]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#C8963E]">
                  Terms & Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white">
              Visit & Enquire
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
                  <span>WhatsApp Desk ({storeInfo.hours})</span>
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
              <p className="font-semibold text-white">Medical Disclaimer</p>
              <p className="mt-1">{storeInfo.medicalDisclaimer}</p>
              <p className="mt-2 text-white/70">
                AYUSH / Drug Licence No.: {storeInfo.ayushLicense} &nbsp;|&nbsp; GSTIN: {storeInfo.gstin}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/65 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {storeInfo.name}. Promotional catalog showcase.
          </p>
          <Link href="/admin" className="text-white/60 hover:text-[#C8963E]">
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
