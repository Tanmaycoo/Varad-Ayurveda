import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { isSafeImageUrl } from "@/lib/security";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json();

  if (body.image !== undefined && !isSafeImageUrl(String(body.image))) {
    return NextResponse.json(
      { success: false, message: "Invalid image URL." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        subtitle:
          body.subtitle !== undefined
            ? String(body.subtitle).trim()
            : undefined,
        imageUrl:
          body.image !== undefined ? String(body.image).trim() : undefined,
        sortOrder:
          body.sortOrder !== undefined ? Number(body.sortOrder) || 0 : undefined,
        isActive:
          body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/category/${updated.slug}`);

    return NextResponse.json({ success: true, category: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "Category not found or invalid input." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      {
        success: false,
        message: `Cannot delete: ${count} product(s) belong to this category. Move or delete them first.`,
      },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/shop");
  return NextResponse.json({ success: true });
}
