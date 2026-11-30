import type { Lang } from "@/lib/i18n";

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function buildGeneralEnquiryUrl(
  whatsappNumber: string,
  storeName: string,
  lang: Lang = "en"
): string {
  const text =
    lang === "mr"
      ? `नमस्कार ${storeName}, मी तुमची आयुर्वेदिक औषधांची वेबसाइट पाहिली आणि मला अधिक माहिती हवी आहे.`
      : `Hello ${storeName}, I saw your Ayurvedic formulations showcase website and would like more details.`;
  return `https://wa.me/${normalizeWhatsappNumber(whatsappNumber)}?text=${encodeURIComponent(text)}`;
}

export function buildProductEnquiryUrl(params: {
  whatsappNumber: string;
  storeName: string;
  productName: string;
  packSize?: string;
  sku?: string;
  lang?: Lang;
}): string {
  const lang = params.lang || "en";
  const lines =
    lang === "mr"
      ? [
          `नमस्कार *${params.storeName}*,`,
          `मी तुमच्या वेबसाइटवर *${params.productName}* पाहिले असून मला त्याबद्दल चौकशी करायची आहे.`,
        ]
      : [
          `Hello *${params.storeName}*,`,
          `I saw *${params.productName}* on your website and would like to enquire about it.`,
        ];
  if (params.packSize) {
    const skuPart = params.sku
      ? ` (${lang === "mr" ? "कोड" : "SKU"}: ${params.sku})`
      : "";
    lines.push(
      lang === "mr"
        ? `पॅक साईझ: ${params.packSize}${skuPart}`
        : `Pack Size: ${params.packSize}${skuPart}`
    );
  }
  lines.push(
    lang === "mr"
      ? "कृपया उपलब्धता आणि दुकानातील माहिती कळवा. धन्यवाद!"
      : "Please share availability and store details. Thank you!"
  );

  return `https://wa.me/${normalizeWhatsappNumber(params.whatsappNumber)}?text=${encodeURIComponent(lines.join("\n"))}`;
}
