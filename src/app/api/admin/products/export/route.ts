import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import { requireAdminApi } from "@/lib/auth";
import { getProducts } from "@/lib/storefront-data";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";

  const products = await getProducts({ includeInactive: true });
  const rows = products.flatMap((p) =>
    p.variants.map((v) => ({
      Category: p.categoryName,
      "Material Code": v.sku,
      "Material Description (English)": p.name,
      "Material Description (Hindi)": p.hindiName,
      "Pack Size": v.packSize,
      Unit: v.unit || "",
      "Dosage Form": p.dosageForm || p.form,
      "MRP (INR)": v.mrp ?? "",
      "PTR (INR)": v.ptr ?? "",
      Brand: p.brand,
    }))
  );

  if (format === "csv") {
    const csv = Papa.unparse(rows);
    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="ayurvedic_catalog_export.csv"',
      },
    });
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Catalog");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="ayurvedic_catalog_export.xlsx"',
    },
  });
}
