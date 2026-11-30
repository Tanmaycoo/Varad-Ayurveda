import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { detectSafeImageMime } from "@/lib/security";

const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1 MB (stored safely as verified base64 data URL for serverless deploy)

export async function POST(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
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
        {
          success: false,
          message: "Image exceeds 1 MB limit for serverless storage.",
        },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const detectedMime = detectSafeImageMime(bytes);
    if (!detectedMime) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid image file. Only genuine JPG, PNG, or WebP files are accepted.",
        },
        { status: 400 }
      );
    }

    const dataUrl = `data:${detectedMime};base64,${bytes.toString("base64")}`;

    return NextResponse.json({
      success: true,
      url: dataUrl,
    });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { success: false, message: "Image upload failed." },
      { status: 500 }
    );
  }
}
