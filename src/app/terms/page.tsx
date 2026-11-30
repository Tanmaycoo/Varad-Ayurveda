import React from "react";
import { getStoreInfo } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl font-bold text-[#1F2A24]">
        Terms & Medical Disclaimer
      </h1>
      <div className="mt-6 space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6 text-sm leading-relaxed text-[#6B756F]">
        <p>{storeInfo.medicalDisclaimer}</p>
        <p>
          Product descriptions, pack sizes, and optional MRP references displayed on {storeInfo.name} are for promotional showcase purposes and subject to in-store availability.
        </p>
      </div>
    </div>
  );
}
