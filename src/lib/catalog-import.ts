import crypto from "node:crypto";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/storefront-data";

export interface ParsedCatalogRow {
  rowNumber: number;
  category: string;
  materialCode: string;
  englishName: string;
  hindiName: string;
  packSize: string;
  unit: string;
  dosageForm: string;
  mrp: number | null;
  ptr: number | null;
  brand: string;
}

export interface CatalogImportError {
  row: number;
  field: string;
  message: string;
  materialCode: string;
}

export interface ParsedCatalogResult {
  validRows: ParsedCatalogRow[];
  errors: CatalogImportError[];
  totalRows: number;
  ignoredColumns: string[];
}

const EXCLUDED_COLUMN_TOKENS = [
  "margin",
  "trade_margin",
  "trade_margin_%",
  "cc",
  "case_count",
  "cc_case_count",
  "cc_(case_count)",
];

export function isExcludedColumnHeader(rawHeader: string): boolean {
  const norm = rawHeader.trim().toLowerCase().replace(/\s+/g, "_");
  return (
    EXCLUDED_COLUMN_TOKENS.includes(norm) ||
    norm === "cc" ||
    norm.startsWith("cc_(") ||
    norm.includes("margin")
  );
}

function normalizeHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function pickField(
  row: Record<string, unknown>,
  candidates: string[]
): string {
  for (const key of Object.keys(row)) {
    const norm = normalizeHeader(key);
    if (candidates.includes(norm)) {
      return String(row[key] ?? "").trim();
    }
  }
  return "";
}

function parseOptionalNumber(raw: string): {
  value: number | null;
  valid: boolean;
} {
  const cleaned = raw.replace(/[,₹\s]/g, "").trim();
  if (!cleaned) return { value: null, valid: true };
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) {
    return { value: null, valid: false };
  }
  return { value: Math.round(num * 100) / 100, valid: true };
}

export function inferCategoryImage(category: string, dosageForm = ""): string {
  const f = dosageForm.toLowerCase();
  const c = category.toLowerCase();

  if (f.includes("oil") || c.includes("tail")) {
    return "/images/products/taila-oil.jpg";
  }
  if (
    f.includes("liquid") ||
    f.includes("syrup") ||
    c.includes("asav") ||
    c.includes("arishta") ||
    c.includes("kadha") ||
    c === "ark"
  ) {
    return "/images/products/asava-syrup.jpg";
  }
  if (
    f.includes("ghee") ||
    f.includes("paste") ||
    c.includes("ghrit") ||
    c.includes("avaleha") ||
    c === "others"
  ) {
    return "/images/products/chyawanprash-jar.jpg";
  }
  if (
    f.includes("powder") ||
    f.includes("granules") ||
    c.includes("churna") ||
    c.includes("bhasma") ||
    c.includes("parpati") ||
    c.includes("pishti") ||
    c.includes("satva")
  ) {
    return c.includes("satva") || f.includes("mineral")
      ? "/images/products/churna-ashwagandha.jpg"
      : "/images/products/churna-triphala.jpg";
  }
  return "/images/products/vati-tablets.jpg";
}

export function formatCategoryDisplayName(rawCategory: string): string {
  const trimmed = rawCategory.trim();
  if (!trimmed) return "Others";
  return trimmed;
}

export function inferCategorySubtitle(rawCategory: string): string {
  const c = rawCategory.trim().toUpperCase();
  const map: Record<string, string> = {
    ARK: "Herbal botanical distillates",
    "ASAV ARISHTA": "Classical fermented tonics",
    "AVALEHA PAK": "Herbal jams & nutritive paks",
    "BRANDED ETHICAL": "Specialty Ayurvedic formulations",
    BHASMA: "Processed mineral preparations",
    CHURNA: "Classical herbal powders",
    GHRIT: "Medicated clarified butter",
    GUGGULU: "Purified resin formulations",
    KADHA: "Traditional herbal decoctions",
    "KUPI PAKWA RASAYAN": "Classical sublimated rasayanas",
    "LAUH MANDOOR": "Iron-based classical formulations",
    OTHERS: "Additional wellness essentials",
    PARPATI: "Classical herbo-mineral flakes",
    PISHTI: "Cooling triturated mineral powders",
    "RAS RASAYAN (SWARNA YUKTA) GOLD": "Gold-enriched classical rasayanas",
    "RAS RASAYAN (SWARNA RAHIT) NON-GOLD": "Classical rasayana formulations",
    "SHODHIT DRAVYA SATVA": "Purified herbal extracts & satvas",
    TAIL: "Classical medicated oils",
    "VATI-GUTIKA": "Compressed herbal tablets",
  };
  return map[c] || "Classical Ayurvedic formulations";
}

function isAppendixOrEmptyRow(rawRow: Record<string, unknown>): boolean {
  const values = Object.values(rawRow).map((v) => String(v ?? "").trim());
  if (values.every((v) => v === "")) return true;

  const firstNonEmpty = values.find((v) => v !== "") || "";
  if (
    firstNonEmpty === "Attribute" ||
    firstNonEmpty === "Category" ||
    firstNonEmpty === "Total" ||
    firstNonEmpty.startsWith("Note:")
  ) {
    return true;
  }

  const keys = Object.keys(rawRow).map(normalizeHeader);
  const hasPage = keys.includes("page");
  const code = pickField(rawRow, ["material_code", "sku", "code"]);
  const cat = pickField(rawRow, ["category"]);
  const eng = pickField(rawRow, [
    "material_description_english",
    "english_name",
    "product_name",
    "name",
  ]);

  // Summary rows at the bottom of the price list have Category + numbers in Item Count / MRP columns, and no Material Code
  if (!code && !eng) {
    return true;
  }

  // Also skip if row has 'Attribute' in Page column
  if (hasPage) {
    const pageVal = pickField(rawRow, ["page"]);
    if (
      pageVal &&
      !/^\d+$/.test(pageVal) &&
      (cat.toLowerCase() === "data type" || !code)
    ) {
      return true;
    }
  }

  return false;
}

export function parseCatalogBuffer(
  buffer: Buffer,
  fileName: string,
  defaultBrand = "Dabur"
): ParsedCatalogResult {
  let rawRows: Record<string, unknown>[] = [];

  if (
    fileName.toLowerCase().endsWith(".xlsx") ||
    fileName.toLowerCase().endsWith(".xls")
  ) {
    const wb = XLSX.read(buffer, { type: "buffer", raw: false });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
      defval: "",
      raw: false,
    });
  } else {
    const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    });
    rawRows = parsed.data;
  }

  const ignoredColumns = new Set<string>();
  const validRows: ParsedCatalogRow[] = [];
  const errors: CatalogImportError[] = [];
  const seenCodes = new Set<string>();
  let totalCandidateRows = 0;

  // Detect any excluded CC or Margin columns from the first row
  if (rawRows.length > 0) {
    for (const key of Object.keys(rawRows[0])) {
      if (isExcludedColumnHeader(key)) {
        ignoredColumns.add(key);
      }
    }
  }

  for (let i = 0; i < rawRows.length; i++) {
    const raw = rawRows[i];
    // Stop cleanly if we reached the Attribute documentation block at the bottom
    const firstCol = String(Object.values(raw)[0] ?? "").trim();
    if (firstCol === "Attribute") {
      break;
    }
    if (isAppendixOrEmptyRow(raw)) {
      continue;
    }

    totalCandidateRows++;
    const rowNumber = i + 2;

    // Strip excluded CC and Margin keys explicitly
    const cleanedRow: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (!isExcludedColumnHeader(k)) {
        cleanedRow[k] = v;
      }
    }

    const category = pickField(cleanedRow, ["category"]);
    const materialCode = pickField(cleanedRow, [
      "material_code",
      "sku",
      "code",
      "item_code",
    ]);
    const englishName = pickField(cleanedRow, [
      "material_description_english",
      "product_name",
      "english_name",
      "name",
      "description_english",
    ]);
    const hindiName = pickField(cleanedRow, [
      "material_description_hindi",
      "hindi_name",
      "description_hindi",
    ]);
    const rawPack = pickField(cleanedRow, ["pack_size", "pack"]);
    const unit = pickField(cleanedRow, ["unit"]);
    const dosageForm =
      pickField(cleanedRow, ["dosage_form", "form"]) || "Classical Formulation";
    const mrpRaw = pickField(cleanedRow, ["mrp_inr", "mrp"]);
    const ptrRaw = pickField(cleanedRow, ["ptr_inr", "ptr"]);
    const brand =
      pickField(cleanedRow, ["brand", "manufacturer"]) || defaultBrand.trim() || "Classical Ayurveda";

    if (!category) {
      errors.push({
        row: rowNumber,
        field: "Category",
        message: "Category is required.",
        materialCode,
      });
      continue;
    }
    if (!materialCode) {
      errors.push({
        row: rowNumber,
        field: "Material Code",
        message: "Material Code is required.",
        materialCode: "",
      });
      continue;
    }
    if (!englishName) {
      errors.push({
        row: rowNumber,
        field: "Material Description (English)",
        message: "English product name is required.",
        materialCode,
      });
      continue;
    }

    const mrpParsed = parseOptionalNumber(mrpRaw);
    if (!mrpParsed.valid) {
      errors.push({
        row: rowNumber,
        field: "MRP (INR)",
        message: `Invalid MRP value "${mrpRaw}".`,
        materialCode,
      });
      continue;
    }

    const ptrParsed = parseOptionalNumber(ptrRaw);
    if (!ptrParsed.valid) {
      errors.push({
        row: rowNumber,
        field: "PTR (INR)",
        message: `Invalid PTR value "${ptrRaw}".`,
        materialCode,
      });
      continue;
    }

    const codeKey = materialCode.toUpperCase();
    if (seenCodes.has(codeKey)) {
      errors.push({
        row: rowNumber,
        field: "Material Code",
        message: `Duplicate Material Code "${materialCode}" in sheet.`,
        materialCode,
      });
      continue;
    }
    seenCodes.add(codeKey);

    const combinedPack =
      rawPack && unit && !rawPack.toLowerCase().includes(unit.toLowerCase())
        ? `${rawPack} ${unit}`
        : rawPack || unit || "Standard Pack";

    validRows.push({
      rowNumber,
      category: formatCategoryDisplayName(category),
      materialCode,
      englishName,
      hindiName,
      packSize: combinedPack,
      unit,
      dosageForm,
      mrp: mrpParsed.value,
      ptr: ptrParsed.value,
      brand,
    });
  }

  return {
    validRows,
    errors,
    totalRows: totalCandidateRows,
    ignoredColumns: Array.from(ignoredColumns),
  };
}

function buildDescriptionFromRow(row: ParsedCatalogRow): string {
  const parts = [`${row.englishName} (${row.category})`];
  if (row.hindiName) {
    parts.push(`Hindi: ${row.hindiName}`);
  }
  parts.push(`Dosage form: ${row.dosageForm}`, `Pack size: ${row.packSize}`);
  return parts.join(" • ");
}

export async function commitCatalogRows(
  rows: ParsedCatalogRow[],
  mode: "replace" | "add_or_update"
): Promise<{ importedCount: number; categoryCount: number }> {
  if (rows.length === 0) {
    throw new Error("No valid product rows to import.");
  }

  return prisma.$transaction(
    async (tx) => {
      if (mode === "replace") {
        await tx.productImage.deleteMany();
        await tx.productVariant.deleteMany();
        await tx.product.deleteMany();
        await tx.category.deleteMany();
      }

      // 1. Bulk-prepare unique categories
      const categoryCache = new Map<
        string,
        { id: string; slug: string; imageUrl: string }
      >();
      const existingCats = await tx.category.findMany();
      for (const c of existingCats) {
        categoryCache.set(c.name.toUpperCase(), {
          id: c.id,
          slug: c.slug,
          imageUrl: c.imageUrl,
        });
      }

      let catSort = existingCats.length + 1;
      const catsToCreate: {
        name: string;
        slug: string;
        subtitle: string;
        imageUrl: string;
        sortOrder: number;
        isActive: boolean;
      }[] = [];
      const seenCatKeys = new Set<string>(categoryCache.keys());

      for (const row of rows) {
        const key = row.category.toUpperCase();
        if (!seenCatKeys.has(key)) {
          seenCatKeys.add(key);
          const slug = slugify(row.category) || `category-${catSort}`;
          catsToCreate.push({
            name: row.category,
            slug,
            subtitle: inferCategorySubtitle(row.category),
            imageUrl: inferCategoryImage(row.category, row.dosageForm),
            sortOrder: catSort++,
            isActive: true,
          });
        }
      }

      if (catsToCreate.length > 0) {
        await tx.category.createMany({
          data: catsToCreate,
          skipDuplicates: true,
        });
        const allCats = await tx.category.findMany();
        for (const c of allCats) {
          categoryCache.set(c.name.toUpperCase(), {
            id: c.id,
            slug: c.slug,
            imageUrl: c.imageUrl,
          });
        }
      }

      // 2. Bulk-prepare unique brands
      const brandCache = new Map<string, string>();
      const existingBrands = await tx.brand.findMany();
      for (const b of existingBrands) {
        brandCache.set(b.name.toUpperCase(), b.id);
      }

      const seenBrandKeys = new Set<string>(brandCache.keys());
      const brandsToCreate: { name: string; slug: string }[] = [];
      for (const row of rows) {
        const bKey = row.brand.toUpperCase();
        if (!seenBrandKeys.has(bKey)) {
          seenBrandKeys.add(bKey);
          brandsToCreate.push({
            name: row.brand,
            slug: slugify(row.brand) || `brand-${Date.now()}`,
          });
        }
      }

      if (brandsToCreate.length > 0) {
        await tx.brand.createMany({
          data: brandsToCreate,
          skipDuplicates: true,
        });
        const allBrands = await tx.brand.findMany();
        for (const b of allBrands) {
          brandCache.set(b.name.toUpperCase(), b.id);
        }
      }

      // 3. Separate updates (add_or_update mode) vs bulk creates
      const usedSlugs = new Set<string>();
      const existingVariantBySku = new Map<
        string,
        { id: string; productId: string }
      >();

      if (mode === "add_or_update") {
        const [existingSlugs, existingVariants] = await Promise.all([
          tx.product.findMany({ select: { slug: true } }),
          tx.productVariant.findMany({
            where: { sku: { in: rows.map((r) => r.materialCode) } },
            select: { id: true, sku: true, productId: true },
          }),
        ]);
        for (const s of existingSlugs) usedSlugs.add(s.slug);
        for (const v of existingVariants) {
          existingVariantBySku.set(v.sku, { id: v.id, productId: v.productId });
        }
      }

      const productRows: {
        id: string;
        slug: string;
        name: string;
        hindiName: string;
        categoryId: string;
        brandId: string;
        form: string;
        dosageForm: string;
        doshasJson: string;
        concernsJson: string;
        prescriptionRequired: boolean;
        shortDescription: string;
        description: string;
        ingredients: string;
        benefitsJson: string;
        dosageUsage: string;
        precautions: string;
        isBestSeller: boolean;
        isNewArrival: boolean;
        isActive: boolean;
      }[] = [];

      const imageRows: {
        productId: string;
        url: string;
        alt: string;
        sortOrder: number;
        isMain: boolean;
      }[] = [];

      const variantRows: {
        productId: string;
        sku: string;
        packSize: string;
        unit: string;
        mrp: number | null;
        ptr: number | null;
        sortOrder: number;
      }[] = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const cat = categoryCache.get(row.category.toUpperCase())!;
        const brandId = brandCache.get(row.brand.toUpperCase())!;
        const imageUrl = inferCategoryImage(row.category, row.dosageForm);
        const formSlug = slugify(row.dosageForm) || "other";
        const summary = buildDescriptionFromRow(row);

        const existingVariant = existingVariantBySku.get(row.materialCode);
        if (mode === "add_or_update" && existingVariant) {
          await tx.product.update({
            where: { id: existingVariant.productId },
            data: {
              name: row.englishName,
              hindiName: row.hindiName,
              categoryId: cat.id,
              brandId,
              form: formSlug,
              dosageForm: row.dosageForm,
              shortDescription: summary,
              isActive: true,
            },
          });
          await tx.productVariant.update({
            where: { id: existingVariant.id },
            data: {
              packSize: row.packSize,
              unit: row.unit,
              mrp: row.mrp,
              ptr: row.ptr,
            },
          });
          continue;
        }

        const baseSlug =
          slugify(`${row.englishName}-${row.materialCode}`) ||
          slugify(row.materialCode) ||
          `item-${i + 1}`;
        let finalSlug = baseSlug;
        let suffix = 1;
        while (usedSlugs.has(finalSlug)) {
          finalSlug = `${baseSlug}-${suffix++}`;
        }
        usedSlugs.add(finalSlug);

        const productId = crypto.randomUUID();
        productRows.push({
          id: productId,
          slug: finalSlug,
          name: row.englishName,
          hindiName: row.hindiName,
          categoryId: cat.id,
          brandId,
          form: formSlug,
          dosageForm: row.dosageForm,
          doshasJson: "[]",
          concernsJson: "[]",
          prescriptionRequired: false,
          shortDescription: summary,
          description: `${row.englishName}${row.hindiName ? ` (${row.hindiName})` : ""} is a classical ${row.category} formulation (${row.dosageForm}) available in ${row.packSize} pack (Material Code: ${row.materialCode}).`,
          ingredients: `Classical ${row.category} formulation — refer to pack label or enquire on WhatsApp for full composition.`,
          benefitsJson: JSON.stringify([
            `Authentic ${row.category} formulation`,
            `Pack size: ${row.packSize} (${row.dosageForm})`,
            `Material Code: ${row.materialCode}`,
          ]),
          dosageUsage:
            "Use as directed by an Ayurvedic physician (Vaidya) or per label instructions.",
          precautions:
            "Consult a qualified practitioner during pregnancy, lactation, or ongoing medical treatment.",
          isBestSeller: i < 8,
          isNewArrival: false,
          isActive: true,
        });

        imageRows.push({
          productId,
          url: imageUrl,
          alt: row.englishName,
          sortOrder: 0,
          isMain: true,
        });

        variantRows.push({
          productId,
          sku: row.materialCode,
          packSize: row.packSize,
          unit: row.unit,
          mrp: row.mrp,
          ptr: row.ptr,
          sortOrder: 0,
        });
      }

      // 4. Bulk insert products, images, and variants in 3 fast batches
      const BATCH_SIZE = 500;
      for (let s = 0; s < productRows.length; s += BATCH_SIZE) {
        await tx.product.createMany({
          data: productRows.slice(s, s + BATCH_SIZE),
        });
        await tx.productImage.createMany({
          data: imageRows.slice(s, s + BATCH_SIZE),
        });
        await tx.productVariant.createMany({
          data: variantRows.slice(s, s + BATCH_SIZE),
        });
      }

      return {
        importedCount: rows.length,
        categoryCount: categoryCache.size,
      };
    },
    { maxWait: 20000, timeout: 60000 }
  );
}
