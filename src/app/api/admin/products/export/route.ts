import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import { requireAdminApi } from "@/lib/auth";
import { getProducts } from "@/lib/storefront-data";
import { sanitizeSpreadsheetCell } from "@/lib/security";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";

  const products = await getProducts({
    includeInactive: true,
    includeAdminFields: true,
  });
  const rows = products.flatMap((p) =>
    p.variants.map((v) => ({
      Category: sanitizeSpreadsheetCell(p.categoryName),
      "Material Code": sanitizeSpreadsheetCell(v.sku),
      "Material Description (English)": sanitizeSpreadsheetCell(p.name),
      "Material Description (Hindi)": sanitizeSpreadsheetCell(p.hindiName),
      "Pack Size": sanitizeSpreadsheetCell(v.packSize),
      Unit: sanitizeSpreadsheetCell(v.unit || ""),
      "Dosage Form": sanitizeSpreadsheetCell(p.dosageForm || p.form),
      "MRP (INR)": v.mrp ?? "",
      "PTR (INR)": v.ptr ?? "",
      Brand: sanitizeSpreadsheetCell(p.brand),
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
