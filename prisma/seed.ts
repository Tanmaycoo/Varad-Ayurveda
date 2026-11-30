import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { commitCatalogRows, parseCatalogBuffer } from "../src/lib/catalog-import";

const prisma = new PrismaClient();

async function main() {
  // 1. Seed default Admin user
  const adminEmail =
    process.env.ADMIN_DEFAULT_EMAIL || "admin@vanavedaayurveda.in";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "Admin@123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Store Administrator",
      email: adminEmail,
      passwordHash,
      role: "admin",
      isActive: true,
    },
  });

  // 2. Seed Store Settings
  const defaultSettings: Record<string, string> = {
    name: process.env.NEXT_PUBLIC_STORE_NAME || "VanaVeda Ayurveda",
    tagline: "Authentic Classical Ayurvedic Formulations",
    heroTitle: "Classical Ayurvedic Formulations & Herbal Range",
    heroSubtitle:
      "Explore our complete classical Ayurvedic catalog with English & Hindi product names, pack sizes, dosage forms, and reference MRP. Enquire directly on WhatsApp or visit our dispensary.",
    whatsappNumber: (
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918888568329"
    ).replace(/\D/g, ""),
    phone: process.env.NEXT_PUBLIC_STORE_PHONE || "+91 88885 68329",
    email: process.env.NEXT_PUBLIC_STORE_EMAIL || "care@vanavedaayurveda.in",
    address:
      "14 Herbal Market Road, Near Ayurveda Bhavan, Pune, Maharashtra 411004",
    hours: "Mon - Sat, 9:30 AM - 8:30 PM",
    ayushLicense: "AYUSH-MH/AYU/2024/00418",
    gstin: "27AABCV1234F1Z5",
    medicalDisclaimer:
      "Information on this site is for educational and promotional purposes only. Ayurvedic medicines and herbs are not a substitute for professional medical diagnosis or treatment. Consult a qualified Vaidya or physician before use.",
    showMrp: "true",
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.storeSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  // 3. Seed ONLY the uploaded CSV catalog (replace any old demo products)
  const csvPath = path.join(process.cwd(), "prisma", "catalog-seed.csv");
  const buffer = fs.readFileSync(csvPath);
  const parsed = parseCatalogBuffer(buffer, "catalog-seed.csv", "Dabur");

  if (parsed.errors.length > 0) {
    console.warn("Seed CSV warnings:", parsed.errors.slice(0, 5));
  }

  const result = await commitCatalogRows(parsed.validRows, "replace");
  console.log(
    `Seed completed: ${result.importedCount} products across ${result.categoryCount} categories seeded (only seeded catalog visible).`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
