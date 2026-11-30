import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import { requireAdminApi } from "@/lib/auth";

const SAMPLE_ROWS = [
  {
    Category: "ASAV ARISHTA",
    "Material Code": "FA161225",
    "Material Description (English)": "Abhyarishta 225ml",
    "Material Description (Hindi)": "अभयारिष्ट 225 मि. ली.",
    "Pack Size": 225,
    Unit: "ml",
    "Dosage Form": "Liquid",
    "MRP (INR)": 132,
    "PTR (INR)": 110.3,
    Brand: "Dabur",
  },
  {
    Category: "CHURNA",
    "Material Code": "FA404100",
    "Material Description (English)": "Ashwagandha Churna 100g",
    "Material Description (Hindi)": "अश्वगंधा चूर्ण 100 ग्राम",
    "Pack Size": 100,
    Unit: "g",
    "Dosage Form": "Powder",
    "MRP (INR)": 200,
    "PTR (INR)": 166.7,
    Brand: "Dabur",
  },
];

export async function GET(req: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";

  if (format === "csv") {
    const csv = Papa.unparse(SAMPLE_ROWS);
    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="ayurvedic_catalog_template.csv"',
      },
    });
  }

  const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Catalog");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="ayurvedic_catalog_template.xlsx"',
    },
  });
}
