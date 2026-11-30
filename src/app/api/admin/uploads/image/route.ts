import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export async function POST(req: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, message: "Image exceeds 2 MB limit." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only .jpg, .jpeg, .png, and .webp images are allowed.",
        },
        { status: 400 }
      );
    }

    const safeName = `${Date.now()}-${path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40)}${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, safeName), bytes);

    return NextResponse.json({
      success: true,
      url: `/uploads/${safeName}`,
    });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { success: false, message: "Image upload failed." },
      { status: 500 }
    );
  }
}
