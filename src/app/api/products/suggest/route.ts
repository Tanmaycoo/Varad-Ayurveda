import { NextResponse } from "next/server";
import { searchProductSuggestions } from "@/lib/storefront-data";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const items = await searchProductSuggestions(q, 6);
  return NextResponse.json({ success: true, items });
}
