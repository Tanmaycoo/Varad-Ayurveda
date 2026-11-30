import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/security";
import { getCategories, slugify } from "@/lib/storefront-data";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const categories = await getCategories({ includeInactive: true });
  return NextResponse.json({ success: true, categories });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { success: false, message: "Category name is required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(String(body.slug || name)) || `category-${Date.now()}`;
    let finalSlug = baseSlug;
    let suffix = 1;
    while (await prisma.category.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${suffix++}`;
    }

    const rawImg = String(body.image || "").trim();
    const safeImg = isSafeImageUrl(rawImg)
      ? rawImg
      : "/images/products/churna-triphala.jpg";

    const created = await prisma.category.create({
      data: {
        name,
        slug: finalSlug,
        subtitle: String(body.subtitle || "").trim(),
        imageUrl: safeImg,
        sortOrder: Number(body.sortOrder) || 0,
        isActive: body.isActive !== false,
      },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/category/${created.slug}`);

    return NextResponse.json(
      { success: true, category: created },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create category error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to create category." },
      { status: 400 }
    );
  }
}
