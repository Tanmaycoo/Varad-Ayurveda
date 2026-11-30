import React from "react";
import Link from "next/link";
import { Leaf, MessageCircle, ShieldCheck } from "lucide-react";
import { getStoreInfo } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-4xl font-bold text-[#1F2A24]">
        About {storeInfo.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#6B756F]">
        {storeInfo.name} showcases authentic classical Ayurvedic churnas, vatis, ghritas, kwaths, fermented asavas/arishtas, and cold-infused tailas with full ingredient transparency, traditional dosage guidance, and personal support.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <Leaf className="h-6 w-6 text-[#2F5D3A]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            Classical Sourcing
          </h2>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            Rooted in Samhita preparations using clean single herbs and verified botanicals.
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <ShieldCheck className="h-6 w-6 text-[#2F5D3A]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            Complete Transparency
          </h2>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            Every formulation highlights full ingredients, dosha suitability, and safety precautions.
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E6E0] bg-white p-5">
          <MessageCircle className="h-6 w-6 text-[#2F5D3A]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#1F2A24]">
            Direct Store & WhatsApp
          </h2>
          <p className="mt-1.5 text-sm text-[#6B756F]">
            Connect on WhatsApp or visit our dispensary in person for personal formulation guidance.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-[#2F5D3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4129]"
        >
          Explore Catalog
        </Link>
      </div>
    </div>
  );
}
