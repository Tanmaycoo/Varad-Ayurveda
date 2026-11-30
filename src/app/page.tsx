import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import {
  getCategories,
  getProducts,
  getStoreInfo,
} from "@/lib/storefront-data";
import { buildGeneralEnquiryUrl } from "@/lib/whatsapp";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [storeInfo, categories, products] = await Promise.all([
    getStoreInfo(),
    getCategories(),
    getProducts(),
  ]);

  const signatureProducts = products.filter((p) => p.isBestSeller).slice(0, 8);
  const featuredList =
    signatureProducts.length > 0 ? signatureProducts : products.slice(0, 8);
  const whatsappUrl = buildGeneralEnquiryUrl(
    storeInfo.whatsappNumber,
    storeInfo.name
  );

  return (
    <div>
      {/* Promotional Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E3E6E0] bg-[#F5F1E8]">
        <div className="relative mx-auto max-w-[1200px]">
          <div className="relative min-h-[420px] md:min-h-[480px]">
            <img
              src="/images/hero-ayurveda.jpg"
              alt="Ayurvedic herbs, brass mortar and pestle, amber oil bottle, and churna jar"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAFAF7]/95 via-[#FAFAF7]/85 to-transparent md:via-[#FAFAF7]/72" />

            <div className="relative z-10 flex min-h-[420px] max-w-xl flex-col justify-center px-4 py-12 md:min-h-[480px] md:px-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#2F5D3A]/20 bg-white/90 px-3 py-1 text-xs font-semibold text-[#2F5D3A]">
                <Leaf className="h-3.5 w-3.5 text-[#C8963E]" />
                {storeInfo.tagline}
              </span>
              <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-[#1F2A24] sm:text-5xl">
                {storeInfo.heroTitle}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#1F2A24]/85 sm:text-lg">
                {storeInfo.heroSubtitle}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1F4129]"
                >
                  <span>Browse All {products.length} Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#2F5D3A]/30 bg-white/90 px-5 py-3 text-sm font-semibold text-[#1F2A24] transition hover:border-[#2F5D3A] hover:bg-white"
                >
                  <MessageCircle className="h-4 w-4 text-[#2F5D3A]" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Formulation Categories */}
      <section className="mx-auto max-w-[1200px] px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#1F2A24]">
              Classical Categories ({categories.length})
            </h2>
            <p className="mt-1 text-sm text-[#6B756F]">
              Explore our complete Ayurvedic range organized by traditional section
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F5D3A] hover:underline"
          >
            <span>View all products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex items-center gap-3 rounded-lg border border-[#E3E6E0] bg-white p-3 transition hover:border-[#2F5D3A] hover:shadow-sm"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#E3E6E0] bg-[#FAFAF7]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <span className="block truncate text-xs font-bold text-[#1F2A24] group-hover:text-[#2F5D3A]">
                  {cat.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#6B756F]">
                  {cat.productCount ?? 0} items
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Formulations */}
      <section className="mx-auto max-w-[1200px] px-4 py-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#1F2A24]">
              Featured Formulations
            </h2>
            <p className="mt-1 text-sm text-[#6B756F]">
              Classical remedies available at our dispensary with English & Hindi labels
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F5D3A] hover:underline"
          >
            <span>View all {products.length}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featuredList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              storeInfo={storeInfo}
            />
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="my-10 border-y border-[#E3E6E0] bg-white py-12">
        <div className="mx-auto max-w-[1200px] px-4">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2F5D3A]/10 text-[#2F5D3A]">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1F2A24]">
                  Authentic Samhita Texts
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B756F]">
                  Classical churnas, asavas, bhasmas, tailas, and rasayanas.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2F5D3A]/10 text-[#2F5D3A]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1F2A24]">
                  AYUSH Licensed Store
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B756F]">
                  Dispensed from our licensed herbal pharmacy with clear material codes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2F5D3A]/10 text-[#2F5D3A]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1F2A24]">
                  Bilingual Catalog
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B756F]">
                  Searchable in both English and Hindi with pack sizes & MRP reference.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2F5D3A]/10 text-[#2F5D3A]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1F2A24]">
                  Direct WhatsApp Enquiry
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B756F]">
                  Connect directly with our dispensary team for guidance or availability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit Our Dispensary */}
      <section className="mx-auto max-w-[1200px] px-4 pb-8">
        <div className="rounded-xl border border-[#2F5D3A]/20 bg-[#2F5D3A] p-6 text-white sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#C8963E]">
                Visit Our Store or Connect Directly
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold">
                Have Questions About a Formulation?
              </h2>
              <p className="mt-2 text-sm text-white/85 sm:text-base">
                Browse our complete catalog online and reach out on WhatsApp or visit {storeInfo.name} in person.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 text-sm text-white/90 sm:grid-cols-2">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8963E]" />
                  <span>{storeInfo.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#C8963E]" />
                  <span>{storeInfo.hours}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#C8963E] px-5 py-3 text-sm font-bold text-[#1F2A24] transition hover:opacity-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
              <a
                href={`tel:${storeInfo.phone.replace(/\s+/g, "")}`}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Phone className="h-4 w-4" />
                <span>Call {storeInfo.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
