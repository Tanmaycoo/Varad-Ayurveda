import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/security";
import { getProducts, slugify } from "@/lib/storefront-data";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const products = await getProducts({
    includeInactive: true,
    includeAdminFields: true,
  });
  return NextResponse.json({ success: true, products });
}

interface VariantPayload {
  sku?: string;
  packSize: string;
  unit?: string;
  mrp?: number | string | null;
  ptr?: number | string | null;
}

interface ImagePayload {
  url: string;
  alt?: string;
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const hindiName = String(body.hindiName || "").trim();
    const brandName = String(body.brandName || "").trim();
    const categoryId = String(body.categoryId || "").trim();
    const dosageForm = String(body.dosageForm || body.form || "Classical Formulation").trim();
    const form = slugify(dosageForm) || "other";

    if (!name || !brandName || !categoryId) {
      return NextResponse.json(
        {
          success: false,
          message: "Product name, brand, and category are required.",
        },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { success: false, message: "Selected category does not exist." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(String(body.slug || name)) || `product-${Date.now()}`;
    let finalSlug = baseSlug;
    let suffix = 1;
    while (await prisma.product.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${suffix++}`;
    }

    const brandSlug = slugify(brandName) || `brand-${Date.now()}`;
    const brand = await prisma.brand.upsert({
      where: { name: brandName },
      update: {},
      create: { name: brandName, slug: brandSlug },
    });

    const rawVariants: VariantPayload[] = Array.isArray(body.variants)
      ? body.variants
      : [];
    const cleanedVariants = rawVariants
      .map((v, idx) => {
        const packSize = String(v.packSize || "").trim();
        if (!packSize) return null;
        const parsedMrp =
          v.mrp === null || v.mrp === undefined || v.mrp === ""
            ? null
            : Number(v.mrp);
        const parsedPtr =
          v.ptr === null || v.ptr === undefined || v.ptr === ""
            ? null
            : Number(v.ptr);
        const autoSku = `${finalSlug.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, "X")}-${Date.now().toString().slice(-4)}-${idx + 1}`;
        return {
          sku: String(v.sku || "").trim() || autoSku,
          packSize,
          unit: String(v.unit || "").trim(),
          mrp: parsedMrp !== null && Number.isFinite(parsedMrp) && parsedMrp >= 0 ? parsedMrp : null,
          ptr: parsedPtr !== null && Number.isFinite(parsedPtr) && parsedPtr >= 0 ? parsedPtr : null,
          sortOrder: idx,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);

    if (cleanedVariants.length === 0) {
      cleanedVariants.push({
        sku: `${finalSlug.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, "X")}-${Date.now().toString().slice(-4)}`,
        packSize: "Standard Pack",
        unit: "",
        mrp: null,
        ptr: null,
        sortOrder: 0,
      });
    }

    const rawImages: ImagePayload[] = Array.isArray(body.images)
      ? body.images
      : [];
    const cleanedImages = rawImages
      .map((img, idx) => ({
        url: String(img.url || "").trim(),
        alt: String(img.alt || name).trim(),
        sortOrder: idx,
        isMain: idx === 0,
      }))
      .filter((img) => isSafeImageUrl(img.url));

    if (cleanedImages.length === 0) {
      cleanedImages.push({
        url: category.imageUrl || "/images/products/churna-triphala.jpg",
        alt: name,
        sortOrder: 0,
        isMain: true,
      });
    }

    const doshas = Array.isArray(body.doshas) ? body.doshas : [];
    const concerns = Array.isArray(body.concerns) ? body.concerns : [];
    const benefits = Array.isArray(body.benefits)
      ? body.benefits.map((b: unknown) => String(b).trim()).filter(Boolean)
      : [];

    const created = await prisma.product.create({
      data: {
        slug: finalSlug,
        name,
        hindiName,
        categoryId: category.id,
        brandId: brand.id,
        form,
        dosageForm,
        doshasJson: JSON.stringify(doshas),
        concernsJson: JSON.stringify(concerns),
        prescriptionRequired: Boolean(body.prescriptionRequired),
        shortDescription: String(body.shortDescription || "").trim(),
        description: String(body.description || "").trim(),
        ingredients: String(body.ingredients || "").trim(),
        benefitsJson: JSON.stringify(benefits),
        dosageUsage: String(body.dosageUsage || "").trim(),
        precautions: String(body.precautions || "").trim(),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival),
        isActive: body.isActive !== false,
        images: { create: cleanedImages },
        variants: { create: cleanedVariants },
      },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/category/${category.slug}`);
    revalidatePath(`/product/${created.slug}`);

    return NextResponse.json(
      { success: true, id: created.id, slug: created.slug },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("Create product error:", err);
    const message =
      err instanceof Error && err.message.includes("Unique constraint")
        ? "A variant Material Code / SKU or product slug already exists."
        : "Failed to create product.";
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
