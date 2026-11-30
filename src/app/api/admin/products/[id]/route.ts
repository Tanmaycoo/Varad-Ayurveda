import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/security";
import { getProductById, slugify } from "@/lib/storefront-data";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const product = await getProductById(id);
  if (!product) {
    return NextResponse.json(
      { success: false, message: "Product not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true, product });
}

export async function PATCH(req: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!existing) {
    return NextResponse.json(
      { success: false, message: "Product not found." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();

    if (
      body.name === undefined &&
      body.variants === undefined &&
      (body.isActive !== undefined ||
        body.isBestSeller !== undefined ||
        body.isNewArrival !== undefined)
    ) {
      const updated = await prisma.product.update({
        where: { id },
        data: {
          isActive:
            body.isActive !== undefined ? Boolean(body.isActive) : undefined,
          isBestSeller:
            body.isBestSeller !== undefined
              ? Boolean(body.isBestSeller)
              : undefined,
          isNewArrival:
            body.isNewArrival !== undefined
              ? Boolean(body.isNewArrival)
              : undefined,
        },
      });
      revalidatePath("/");
      revalidatePath("/shop");
      revalidatePath(`/category/${existing.category.slug}`);
      revalidatePath(`/product/${updated.slug}`);
      return NextResponse.json({ success: true, product: updated });
    }

    const name = String(body.name || "").trim();
    const hindiName = String(body.hindiName || "").trim();
    const brandName = String(body.brandName || "").trim();
    const categoryId = String(body.categoryId || "").trim();
    const dosageForm = String(
      body.dosageForm || body.form || existing.dosageForm || existing.form
    ).trim();
    const form = slugify(dosageForm) || existing.form;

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

    const brandSlug = slugify(brandName) || `brand-${Date.now()}`;
    const brand = await prisma.brand.upsert({
      where: { name: brandName },
      update: {},
      create: { name: brandName, slug: brandSlug },
    });

    const rawVariants = Array.isArray(body.variants) ? body.variants : [];
    const cleanedVariants = rawVariants
      .map(
        (
          v: {
            sku?: string;
            packSize?: string;
            unit?: string;
            mrp?: number | string | null;
            ptr?: number | string | null;
          },
          idx: number
        ) => {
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
          return {
            sku:
              String(v.sku || "").trim() ||
              `${existing.slug.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, "X")}-${Date.now().toString().slice(-4)}-${idx + 1}`,
            packSize,
            unit: String(v.unit || "").trim(),
            mrp:
              parsedMrp !== null && Number.isFinite(parsedMrp) && parsedMrp >= 0
                ? parsedMrp
                : null,
            ptr:
              parsedPtr !== null && Number.isFinite(parsedPtr) && parsedPtr >= 0
                ? parsedPtr
                : null,
            sortOrder: idx,
          };
        }
      )
      .filter(
        (
          v: {
            sku: string;
            packSize: string;
            unit: string;
            mrp: number | null;
            ptr: number | null;
            sortOrder: number;
          } | null
        ): v is {
          sku: string;
          packSize: string;
          unit: string;
          mrp: number | null;
          ptr: number | null;
          sortOrder: number;
        } => v !== null
      );

    if (cleanedVariants.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one pack size is required." },
        { status: 400 }
      );
    }

    const rawImages = Array.isArray(body.images) ? body.images : [];
    const cleanedImages = rawImages
      .map((img: { url?: string; alt?: string }, idx: number) => ({
        url: String(img.url || "").trim(),
        alt: String(img.alt || name).trim(),
        sortOrder: idx,
        isMain: idx === 0,
      }))
      .filter((img: { url: string }) => isSafeImageUrl(img.url));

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

    await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productVariant.deleteMany({ where: { productId: id } });

      await tx.product.update({
        where: { id },
        data: {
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
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/category/${existing.category.slug}`);
    revalidatePath(`/category/${category.slug}`);
    revalidatePath(`/product/${existing.slug}`);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json(
      {
        success: false,
        message: "Could not update product. Check that SKUs are unique.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!existing) {
    return NextResponse.json(
      { success: false, message: "Product not found." },
      { status: 404 }
    );
  }

  await prisma.product.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/category/${existing.category.slug}`);
  revalidatePath(`/product/${existing.slug}`);

  return NextResponse.json({ success: true });
}
