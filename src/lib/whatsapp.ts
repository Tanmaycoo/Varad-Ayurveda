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
  storeName: string
): string {
  const text = `Hello ${storeName}, I saw your Ayurvedic formulations showcase website and would like more details.`;
  return `https://wa.me/${normalizeWhatsappNumber(whatsappNumber)}?text=${encodeURIComponent(text)}`;
}

export function buildProductEnquiryUrl(params: {
  whatsappNumber: string;
  storeName: string;
  productName: string;
  packSize?: string;
  sku?: string;
}): string {
  const lines = [
    `Hello *${params.storeName}*,`,
    `I saw *${params.productName}* on your website and would like to enquire about it.`,
  ];
  if (params.packSize) {
    lines.push(`Pack Size: ${params.packSize}${params.sku ? ` (SKU: ${params.sku})` : ""}`);
  }
  lines.push("Please share availability and store details. Thank you!");

  return `https://wa.me/${normalizeWhatsappNumber(params.whatsappNumber)}?text=${encodeURIComponent(lines.join("\n"))}`;
}
