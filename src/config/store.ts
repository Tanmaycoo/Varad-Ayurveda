function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export const storeConfig = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "VanaVeda Ayurveda",
  tagline: "Authentic Classical & Wellness Formulations",
  whatsappNumber: normalizeWhatsappNumber(
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918888568329"
  ),
  phone: process.env.NEXT_PUBLIC_STORE_PHONE || "+91 88885 68329",
  email: process.env.NEXT_PUBLIC_STORE_EMAIL || "care@vanavedaayurveda.in",
  address:
    "14 Herbal Market Road, Near Ayurveda Bhavan, Pune, Maharashtra 411004",
  hours: "Mon - Sat, 9:30 AM - 8:30 PM",
  ayushLicense: "AYUSH-MH/AYU/2024/00418",
  gstin: "27AABCV1234F1Z5",
  medicalDisclaimer:
    "Information on this site is for educational and promotional purposes only. Ayurvedic medicines and herbs are not a substitute for professional medical diagnosis or treatment. Consult a qualified Vaidya or physician before use, especially during pregnancy, lactation, or ongoing medication.",
} as const;
