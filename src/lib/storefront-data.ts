import { prisma } from "@/lib/prisma";
import { storeConfig } from "@/config/store";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";
import type {
  Category,
  ConcernSlug,
  Dosha,
  Product,
  ProductForm,
  StoreInfo,
} from "@/types/store";

function parseJsonArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getStoreInfo(): Promise<StoreInfo> {
  const rows = await prisma.storeSetting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  return {
    name: map.get("name") || storeConfig.name,
    tagline: map.get("tagline") || storeConfig.tagline,
    heroTitle:
      map.get("heroTitle") || "Natural Healing Rooted in Authentic Ayurveda",
    heroSubtitle:
      map.get("heroSubtitle") ||
      "Explore our classical churnas, vatis, ghritas, and cold-infused tailas. Review full herbal details and enquire directly on WhatsApp or visit our dispensary.",
    whatsappNumber: normalizeWhatsappNumber(
      map.get("whatsappNumber") || storeConfig.whatsappNumber
    ),
    phone: map.get("phone") || storeConfig.phone,
    email: map.get("email") || storeConfig.email,
    address: map.get("address") || storeConfig.address,
    hours: map.get("hours") || storeConfig.hours,
    ayushLicense: map.get("ayushLicense") || storeConfig.ayushLicense,
    gstin: map.get("gstin") || storeConfig.gstin,
    medicalDisclaimer:
      map.get("medicalDisclaimer") || storeConfig.medicalDisclaimer,
    showMrp: (map.get("showMrp") ?? "true") !== "false",
  };
}

export async function getCategories(options?: {
  includeInactive?: boolean;
}): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    where: options?.includeInactive ? undefined : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return rows.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle,
    image: c.imageUrl,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productCount: c._count.products,
  }));
}

type DbProductWithRelations = Awaited<
  ReturnType<typeof queryRawProducts>
>[number];

async function queryRawProducts(includeInactive: boolean) {
  return prisma.product.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: [{ isBestSeller: "desc" }, { createdAt: "desc" }],
    include: {
      category: true,
      brand: true,
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export function mapDbProduct(
  row: DbProductWithRelations,
  options?: { includeAdminFields?: boolean }
): Product {
  const includeAdmin = Boolean(options?.includeAdminFields);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    hindiName: row.hindiName || "",
    brand: row.brand.name,
    categoryId: row.categoryId,
    categorySlug: row.category.slug,
    categoryName: row.category.name,
    form: row.form as ProductForm,
    dosageForm: row.dosageForm || row.form,
    doshas: parseJsonArray<Dosha>(row.doshasJson),
    concerns: parseJsonArray<ConcernSlug>(row.concernsJson),
    prescriptionRequired: row.prescriptionRequired,
    shortDescription: row.shortDescription,
    description: row.description,
    ingredients: row.ingredients,
    benefits: parseJsonArray<string>(row.benefitsJson),
    dosageUsage: row.dosageUsage,
    precautions: row.precautions,
    images:
      row.images.length > 0
        ? row.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt || row.name }))
        : [{ url: row.category.imageUrl, alt: row.name }],
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      packSize: v.packSize,
      unit: v.unit || "",
      mrp: v.mrp,
      ...(includeAdmin ? { ptr: v.ptr } : {}),
    })),
    isBestSeller: row.isBestSeller,
    isNewArrival: row.isNewArrival,
    isActive: row.isActive,
  };
}

export async function getProducts(options?: {
  includeInactive?: boolean;
  includeAdminFields?: boolean;
}): Promise<Product[]> {
  const rows = await queryRawProducts(Boolean(options?.includeInactive));
  return rows.map((row) =>
    mapDbProduct(row, { includeAdminFields: options?.includeAdminFields })
  );
}

export interface SearchSuggestItem {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  categoryName: string;
  brand: string;
  sku: string;
  mrp: number | null;
  imageUrl: string;
}

export async function searchProductSuggestions(
  q: string,
  limit = 6
): Promise<SearchSuggestItem[]> {
  const term = q.trim();
  if (term.length < 2) return [];

  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { hindiName: { contains: term, mode: "insensitive" } },
        { shortDescription: { contains: term, mode: "insensitive" } },
        { category: { name: { contains: term, mode: "insensitive" } } },
        { variants: { some: { sku: { contains: term, mode: "insensitive" } } } },
      ],
    },
    take: limit,
    orderBy: [{ isBestSeller: "desc" }, { name: "asc" }],
    include: {
      category: true,
      brand: true,
      images: { take: 1, orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
      variants: { take: 1, orderBy: { sortOrder: "asc" } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    hindiName: r.hindiName,
    categoryName: r.category.name,
    brand: r.brand.name,
    sku: r.variants[0]?.sku || "",
    mrp: r.variants[0]?.mrp ?? null,
    imageUrl: r.images[0]?.url || r.category.imageUrl,
  }));
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      brand: true,
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!row || !row.isActive) return null;
  return mapDbProduct(row);
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      brand: true,
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
      variants: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!row) return null;
  return mapDbProduct(row, { includeAdminFields: true });
}

export function getRelatedProducts(
  product: Product,
  allProducts: Product[],
  limit = 4
): Product[] {
  return allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categorySlug === product.categorySlug ||
          p.concerns.some((c) => product.concerns.includes(c)))
    )
    .slice(0, limit);
}

export async function getBrands(): Promise<{ id: string; name: string; slug: string }[]> {
  return prisma.brand.findMany({ orderBy: { name: "asc" } });
}
