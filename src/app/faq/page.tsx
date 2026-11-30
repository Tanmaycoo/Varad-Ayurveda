import React from "react";
import Link from "next/link";
import { getStoreInfo } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const storeInfo = await getStoreInfo();

  const faqs = [
    {
      q: "Can I buy products directly on this website?",
      a: `This website serves as an informational showcase for ${storeInfo.name}. You can explore full formulation details, ingredients, benefits, and reference MRP, then click Enquire on WhatsApp or visit our dispensary in person.`,
    },
    {
      q: "How do I enquire about a specific formulation?",
      a: "Open any product page, pick the pack size you are interested in, and click 'Enquire on WhatsApp'. It opens a chat with our dispensary desk pre-filled with that product's details.",
    },
    {
      q: "What if a product says 'Rx Advised'?",
      a: "Some classical formulations such as Yograj Guggulu should be taken under a qualified Vaidya's guidance. You can share your prescription directly on WhatsApp or bring it when visiting our store.",
    },
    {
      q: "Are prices shown on the website final?",
      a: "Displayed MRP figures are reference prices inclusive of applicable taxes. Our store team confirms exact pack availability when you enquire.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl font-bold text-[#1F2A24]">
        Frequently Asked Questions
      </h1>
      <div className="mt-8 space-y-4">
        {faqs.map((item) => (
          <div
            key={item.q}
            className="rounded-xl border border-[#E3E6E0] bg-white p-5"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
              {item.q}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B756F]">
              {item.a}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Link
          href="/shop"
          className="text-sm font-semibold text-[#2F5D3A] hover:underline"
        >
          ← Return to catalog
        </Link>
      </div>
    </div>
  );
}
