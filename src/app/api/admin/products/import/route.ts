import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  commitCatalogRows,
  parseCatalogBuffer,
} from "@/lib/catalog-import";

export const maxDuration = 60;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  const { errorResponse } = await requireAdminApi(req);
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const action = String(formData.get("action") || "preview");
    const modeRaw = String(formData.get("mode") || "replace");
    const mode = modeRaw === "add_or_update" ? "add_or_update" : "replace";
    const defaultBrand = String(formData.get("defaultBrand") || "Dabur").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a .csv or .xlsx file." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, message: "File exceeds the 5 MB limit." },
        { status: 400 }
      );
    }

    const lowerName = file.name.toLowerCase();
    if (
      !lowerName.endsWith(".csv") &&
      !lowerName.endsWith(".xlsx") &&
      !lowerName.endsWith(".xls")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only .xlsx, .xls, and .csv files are supported.",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = parseCatalogBuffer(buffer, file.name, defaultBrand);

    if (action === "preview") {
      return NextResponse.json({
        success: true,
        fileName: file.name,
        totalRows: parsed.totalRows,
        validCount: parsed.validRows.length,
        errorCount: parsed.errors.length,
        ignoredColumns: parsed.ignoredColumns,
        previewRows: parsed.validRows.slice(0, 50),
        errors: parsed.errors,
      });
    }

    if (parsed.validRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No valid product rows found in the uploaded file.",
          errors: parsed.errors,
        },
        { status: 400 }
      );
    }

    const result = await commitCatalogRows(parsed.validRows, mode);

    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");

    return NextResponse.json({
      success: true,
      mode,
      importedCount: result.importedCount,
      categoryCount: result.categoryCount,
      errorCount: parsed.errors.length,
      ignoredColumns: parsed.ignoredColumns,
      errors: parsed.errors,
    });
  } catch (err) {
    console.error("Catalog import error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to parse or import Excel/CSV file." },
      { status: 500 }
    );
  }
}
