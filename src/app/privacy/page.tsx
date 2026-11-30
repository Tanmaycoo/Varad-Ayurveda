import React from "react";
import { getStoreInfo } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl font-bold text-[#1F2A24]">
        Privacy Policy
      </h1>
      <div className="mt-6 space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6 text-sm leading-relaxed text-[#6B756F]">
        <p>
          {storeInfo.name} operates this website as a public informational and promotional showcase. No personal payment details or customer accounts are collected on the public storefront.
        </p>
        <p>
          Clicking &ldquo;Enquire on WhatsApp&rdquo; opens your WhatsApp application directly to chat with {storeInfo.name} at {storeInfo.phone}.
        </p>
      </div>
    </div>
  );
}
