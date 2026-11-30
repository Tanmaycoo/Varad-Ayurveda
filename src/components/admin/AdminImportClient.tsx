"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  Upload,
} from "lucide-react";

interface PreviewRow {
  rowNumber: number;
  category: string;
  materialCode: string;
  englishName: string;
  hindiName: string;
  packSize: string;
  dosageForm: string;
  mrp: number | null;
  ptr: number | null;
  brand: string;
}

interface ImportErrorRow {
  row: number;
  field: string;
  message: string;
  materialCode: string;
}

interface PreviewResponse {
  success: boolean;
  fileName: string;
  totalRows: number;
  validCount: number;
  errorCount: number;
  ignoredColumns: string[];
  previewRows: PreviewRow[];
  errors: ImportErrorRow[];
  message?: string;
}

export function AdminImportClient() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"replace" | "add_or_update">("replace");
  const [defaultBrand, setDefaultBrand] = useState("Dabur");
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState("");
  const [commitSuccess, setCommitSuccess] = useState<{
    importedCount: number;
    categoryCount: number;
    mode: string;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] || null;
    setFile(picked);
    setPreview(null);
    setCommitSuccess(null);
    setError("");
    if (picked) {
      await runPreview(picked, defaultBrand);
    }
  };

  const runPreview = async (targetFile: File, brand: string) => {
    setLoadingPreview(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", targetFile);
      fd.append("action", "preview");
      fd.append("defaultBrand", brand);

      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as PreviewResponse;
      if (!res.ok || !data.success) {
        setError(data.message || "Could not read file.");
        return;
      }
      setPreview(data);
    } catch {
      setError("Failed to upload file for preview.");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleCommit = async () => {
    if (!file || !preview || preview.validCount === 0) return;
    setCommitting(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("action", "commit");
      fd.append("mode", mode);
      fd.append("defaultBrand", defaultBrand);

      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Import failed.");
        return;
      }
      setCommitSuccess({
        importedCount: data.importedCount,
        categoryCount: data.categoryCount,
        mode: data.mode,
      });
      router.refresh();
    } catch {
      setError("Network error while importing catalog.");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F5D3A] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#1F2A24]">
            Seed / Import Catalog from Excel or CSV
          </h1>
          <p className="mt-1 text-sm text-[#6B756F]">
            Upload your `.xlsx` or `.csv` product price list. Columns named{" "}
            <strong>CC</strong> and <strong>Margin</strong> are automatically excluded.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/import/template?format=xlsx"
            download="ayurvedic_catalog_template.xlsx"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E3E6E0] bg-white px-4 py-2 text-xs font-semibold text-[#1F2A24] hover:border-[#2F5D3A]"
          >
            <Download className="h-4 w-4 text-[#2F5D3A]" />
            <span>Download Excel Template</span>
          </a>
          <a
            href="/api/admin/products/import/template?format=csv"
            download="ayurvedic_catalog_template.csv"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E3E6E0] bg-white px-4 py-2 text-xs font-semibold text-[#1F2A24] hover:border-[#2F5D3A]"
          >
            <Download className="h-4 w-4 text-[#2F5D3A]" />
            <span>Download CSV Template</span>
          </a>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-4 py-3 text-sm text-[#C62828]"
        >
          {error}
        </div>
      )}

      {commitSuccess && (
        <div className="rounded-xl border border-[#2E7D32]/30 bg-[#F2F9F3] p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#2E7D32]" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1F4129]">
                Catalog Seeded Successfully
              </h2>
              <p className="mt-1 text-sm text-[#1F4129]">
                Imported <strong>{commitSuccess.importedCount}</strong> products
                across <strong>{commitSuccess.categoryCount}</strong> categories
                ({commitSuccess.mode === "replace"
                  ? "only these seeded products are now visible on the website"
                  : "added/updated alongside existing products"}
                ).
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/admin/products"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#2F5D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F4129]"
                >
                  View Admin Products
                </Link>
                <a
                  href="/shop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-[#2F5D3A] bg-white px-4 py-2 text-xs font-semibold text-[#2F5D3A]"
                >
                  Open Public Showcase
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload & Options Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E3E6E0] bg-white p-6 lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            1. Upload Excel (.xlsx) or CSV File
          </h2>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#2F5D3A]/35 bg-[#FAFAF7] p-8 text-center transition hover:border-[#2F5D3A]">
            <FileSpreadsheet className="h-10 w-10 text-[#2F5D3A]" />
            <p className="mt-3 text-sm font-semibold text-[#1F2A24]">
              {file ? file.name : "Click to choose an .xlsx, .xls, or .csv file"}
            </p>
            <p className="mt-1 text-xs text-[#6B756F]">
              Supports Category, Material Code, Material Description (English & Hindi), Pack Size, Unit, Dosage Form, MRP, and PTR.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2F5D3A] px-4 py-2 text-xs font-semibold text-white">
              <Upload className="h-3.5 w-3.5" />
              <span>{loadingPreview ? "Reading File..." : "Select Sheet"}</span>
            </span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              disabled={loadingPreview}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            2. Import Options
          </h2>

          <div>
            <label
              htmlFor="import-brand"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]"
            >
              Default Brand (if sheet omits Brand)
            </label>
            <input
              id="import-brand"
              type="text"
              value={defaultBrand}
              onChange={(e) => setDefaultBrand(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B756F]">
              Catalog Mode
            </span>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E3E6E0] p-3 text-xs">
              <input
                type="radio"
                name="import-mode"
                checked={mode === "replace"}
                onChange={() => setMode("replace")}
                className="mt-0.5 accent-[#2F5D3A]"
              />
              <div>
                <p className="font-semibold text-[#1F2A24]">
                  Replace Catalog (Only seeded products visible)
                </p>
                <p className="mt-0.5 text-[#6B756F]">
                  Clears old products/categories and makes only this sheet visible.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E3E6E0] p-3 text-xs">
              <input
                type="radio"
                name="import-mode"
                checked={mode === "add_or_update"}
                onChange={() => setMode("add_or_update")}
                className="mt-0.5 accent-[#2F5D3A]"
              />
              <div>
                <p className="font-semibold text-[#1F2A24]">
                  Add / Update by Material Code
                </p>
                <p className="mt-0.5 text-[#6B756F]">
                  Updates matching Material Codes and appends new products.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1F2A24]">
                3. Preview ({preview.validCount} Valid Rows)
              </h2>
              <p className="text-xs text-[#6B756F]">
                Showing first {preview.previewRows.length} of {preview.validCount} parsed rows from{" "}
                <strong>{preview.fileName}</strong>.
              </p>
            </div>

            <button
              type="button"
              disabled={committing || preview.validCount === 0}
              onClick={handleCommit}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4129] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {committing
                  ? "Seeding Catalog..."
                  : mode === "replace"
                    ? `Replace Catalog with ${preview.validCount} Products`
                    : `Import / Update ${preview.validCount} Products`}
              </span>
            </button>
          </div>

          {preview.ignoredColumns.length > 0 && (
            <div className="flex items-center gap-2.5 rounded-lg border border-[#2F5D3A]/20 bg-[#FAFAF7] px-4 py-2.5 text-xs text-[#1F2A24]">
              <Info className="h-4 w-4 shrink-0 text-[#2F5D3A]" />
              <span>
                Excluded columns automatically ignored:{" "}
                <strong>{preview.ignoredColumns.join(", ")}</strong>
              </span>
            </div>
          )}

          {preview.errorCount > 0 && (
            <div className="rounded-lg border border-[#E08A00]/30 bg-[#FFFBF2] p-4 text-xs text-[#7C4A00]">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-[#E08A00]" />
                <span>{preview.errorCount} row(s) skipped due to validation errors:</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {preview.errors.slice(0, 10).map((err, i) => (
                  <li key={i}>
                    Row {err.row} ({err.field}): {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-[#E3E6E0]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E3E6E0] bg-[#FAFAF7] uppercase text-[#6B756F]">
                <tr>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Material Code</th>
                  <th className="px-3 py-2.5">English Name</th>
                  <th className="px-3 py-2.5">Hindi Name</th>
                  <th className="px-3 py-2.5">Pack Size</th>
                  <th className="px-3 py-2.5">Dosage Form</th>
                  <th className="px-3 py-2.5">MRP (INR)</th>
                  <th className="px-3 py-2.5">PTR (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E6E0]">
                {preview.previewRows.map((row) => (
                  <tr key={`${row.rowNumber}-${row.materialCode}`}>
                    <td className="px-3 py-2 font-medium text-[#2F5D3A]">
                      {row.category}
                    </td>
                    <td className="px-3 py-2 font-mono text-[#1F2A24]">
                      {row.materialCode}
                    </td>
                    <td className="px-3 py-2 font-medium text-[#1F2A24]">
                      {row.englishName}
                    </td>
                    <td className="px-3 py-2 text-[#6B756F]">
                      {row.hindiName || "—"}
                    </td>
                    <td className="px-3 py-2 text-[#1F2A24]">{row.packSize}</td>
                    <td className="px-3 py-2 text-[#6B756F]">
                      {row.dosageForm}
                    </td>
                    <td className="px-3 py-2 font-semibold text-[#1F2A24]">
                      {row.mrp !== null ? `₹${row.mrp}` : "—"}
                    </td>
                    <td className="px-3 py-2 text-[#6B756F]">
                      {row.ptr !== null ? `₹${row.ptr}` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
