import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { getStoreInfo } from "@/lib/storefront-data";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const settings = await getStoreInfo();
  return NextResponse.json({ success: true, settings });
}

export async function PATCH(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const pairs: [string, string][] = [
      ["name", String(body.name || "").trim()],
      ["tagline", String(body.tagline || "").trim()],
      ["heroTitle", String(body.heroTitle || "").trim()],
      ["heroSubtitle", String(body.heroSubtitle || "").trim()],
      [
        "whatsappNumber",
        normalizeWhatsappNumber(String(body.whatsappNumber || "")),
      ],
      ["phone", String(body.phone || "").trim()],
      ["email", String(body.email || "").trim()],
      ["address", String(body.address || "").trim()],
      ["hours", String(body.hours || "").trim()],
      ["ayushLicense", String(body.ayushLicense || "").trim()],
      ["gstin", String(body.gstin || "").trim()],
      ["medicalDisclaimer", String(body.medicalDisclaimer || "").trim()],
      ["showMrp", body.showMrp === false ? "false" : "true"],
    ];

    await prisma.$transaction(
      pairs
        .filter(([, val]) => val !== "")
        .map(([key, value]) =>
          prisma.storeSetting.upsert({
            where: { key },
            update: { value },
            create: { key, value },
          })
        )
    );

    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/contact");
    revalidatePath("/about");

    const updated = await getStoreInfo();
    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to save store settings." },
      { status: 500 }
    );
  }
}
