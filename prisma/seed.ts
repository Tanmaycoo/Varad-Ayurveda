import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { commitCatalogRows, parseCatalogBuffer } from "../src/lib/catalog-import";

const DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT NOT NULL DEFAULT '/images/products/churna-triphala.jpg',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Brand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hindiName" TEXT NOT NULL DEFAULT '',
    "categoryId" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "form" TEXT NOT NULL DEFAULT 'other',
    "dosageForm" TEXT NOT NULL DEFAULT '',
    "doshasJson" TEXT NOT NULL DEFAULT '[]',
    "concernsJson" TEXT NOT NULL DEFAULT '[]',
    "prescriptionRequired" BOOLEAN NOT NULL DEFAULT false,
    "shortDescription" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "ingredients" TEXT NOT NULL DEFAULT '',
    "benefitsJson" TEXT NOT NULL DEFAULT '[]',
    "dosageUsage" TEXT NOT NULL DEFAULT '',
    "precautions" TEXT NOT NULL DEFAULT '',
    "isBestSeller" BOOLEAN NOT NULL DEFAULT false,
    "isNewArrival" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "ProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isMain" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "packSize" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT '',
    "mrp" DOUBLE PRECISION,
    "ptr" DOUBLE PRECISION,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE TABLE IF NOT EXISTS "StoreSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("key")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Category_slug_key" ON "Category"("slug");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Brand_name_key" ON "Brand"("name");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Brand_slug_key" ON "Brand"("slug");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Product_slug_key" ON "Product"("slug");`,
  `CREATE INDEX IF NOT EXISTS "Product_categoryId_idx" ON "Product"("categoryId");`,
  `CREATE INDEX IF NOT EXISTS "Product_isActive_idx" ON "Product"("isActive");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "ProductVariant_sku_key" ON "ProductVariant"("sku");`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Product_categoryId_fkey') THEN
      ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Product_brandId_fkey') THEN
      ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductImage_productId_fkey') THEN
      ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductVariant_productId_fkey') THEN
      ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END $$;`,
];

async function ensureSchemaReady() {
  const check = await prisma.$queryRawUnsafe<{ reg: string | null }[]>(
    `SELECT to_regclass('public."Product"')::text AS reg`
  );
  if (check[0]?.reg) {
    return;
  }

  console.log("Creating PostgreSQL schema tables...");
  for (const sql of DDL_STATEMENTS) {
    await prisma.$executeRawUnsafe(sql);
  }
}

async function runWithRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isPoolBusy =
        msg.includes("EMAXCONNSESSION") || msg.includes("max clients reached");
      if (!isPoolBusy || i === attempts) {
        throw err;
      }
      console.warn(
        `Database connection pool busy (attempt ${i}/${attempts}); retrying in ${i * 3}s...`
      );
      await new Promise((r) => setTimeout(r, i * 3000));
    }
  }
  throw new Error("Unreachable");
}

async function main() {
  await runWithRetry(() => ensureSchemaReady());

  // 1. Seed initial Admin user only if not present
  const adminEmail = (
    process.env.ADMIN_DEFAULT_EMAIL || "admin@vanavedaayurveda.in"
  )
    .trim()
    .toLowerCase();
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const adminPassword =
      process.env.ADMIN_DEFAULT_PASSWORD ||
      (process.env.NODE_ENV === "production" ? "" : "Admin@123");
    if (!adminPassword) {
      throw new Error(
        "ADMIN_DEFAULT_PASSWORD must be set in environment variables to seed the initial admin account."
      );
    }
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        name: "Store Administrator",
        email: adminEmail,
        passwordHash,
        role: "admin",
        isActive: true,
      },
    });
  }

  // 2. Seed Store Settings (1 query, skip existing keys)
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
    address: "Kamti BK, Solapur, 413253",
    hours: "Mon - Sat, 9:30 AM - 8:30 PM",
    ayushLicense: "AYUSH-MH/AYU/2024/00418",
    gstin: "27AABCV1234F1Z5",
    medicalDisclaimer:
      "Information on this site is for educational and promotional purposes only. Ayurvedic medicines and herbs are not a substitute for professional medical diagnosis or treatment. Consult a qualified Vaidya or physician before use.",
    showMrp: "true",
  };

  await prisma.storeSetting.createMany({
    data: Object.entries(defaultSettings).map(([key, value]) => ({
      key,
      value,
    })),
    skipDuplicates: true,
  });

  await prisma.storeSetting.updateMany({
    where: {
      key: "address",
      value: {
        in: [
          "14 Herbal Market Road, Near Ayurveda Bhavan, Pune, Maharashtra 411004",
          "Kamt BK,Solapur,413253",
        ],
      },
    },
    data: { value: "Kamti BK, Solapur, 413253" },
  });

  // 3. Seed 431-item CSV catalog only when database is empty (or when --force is passed)
  const forceSeed = process.argv.includes("--force");
  const existingCount = await prisma.product.count();

  if (existingCount === 0 || forceSeed) {
    const csvPath = path.join(process.cwd(), "prisma", "catalog-seed.csv");
    const buffer = fs.readFileSync(csvPath);
    const parsed = parseCatalogBuffer(buffer, "catalog-seed.csv", "Dabur");
    const result = await commitCatalogRows(parsed.validRows, "replace");
    console.log(
      `Seed completed: ${result.importedCount} products across ${result.categoryCount} categories seeded.`
    );
  } else {
    console.log(
      `Catalog already contains ${existingCount} products; skipping overwrite (pass --force to re-seed).`
    );
  }
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
