"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Save } from "lucide-react";
import type { StoreInfo } from "@/types/store";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: StoreInfo;
}) {
  const router = useRouter();
  const [form, setForm] = useState<StoreInfo>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");
  const [changingPwd, setChangingPwd] = useState(false);

  const updateField = <K extends keyof StoreInfo>(
    key: K,
    value: StoreInfo[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not save settings.");
        return;
      }
      setForm(data.settings);
      setSavedMsg("Settings saved and published to live website.");
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2A24]">
          Store & Advertisement Settings
        </h1>
        <p className="mt-1 text-sm text-[#6B756F]">
          Update your promotional hero message, WhatsApp enquiry number, dispensary address, and MRP display preference.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-4 py-3 text-sm text-[#C62828]">
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="rounded-lg border border-[#2E7D32]/30 bg-[#F2F9F3] px-4 py-3 text-sm text-[#1F4129]">
            {savedMsg}
          </div>
        )}

        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            Brand & Promotional Hero
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                Store / Brand Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                Top Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => updateField("tagline", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A24]">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={form.heroTitle}
              onChange={(e) => updateField("heroTitle", e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A24]">
              Hero Description
            </label>
            <textarea
              rows={3}
              value={form.heroSubtitle}
              onChange={(e) => updateField("heroSubtitle", e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-2 text-sm font-medium text-[#1F2A24]">
            <input
              type="checkbox"
              checked={form.showMrp}
              onChange={(e) => updateField("showMrp", e.target.checked)}
              className="h-4 w-4 accent-[#2F5D3A]"
            />
            <span>
              Show optional Reference MRP on product cards & detail pages
            </span>
          </label>
        </section>

        <section className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            WhatsApp & Dispensary Contact
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                WhatsApp Enquiry Number (with country code, e.g. 918888568329)
              </label>
              <input
                type="text"
                required
                value={form.whatsappNumber}
                onChange={(e) => updateField("whatsappNumber", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                Display Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                Contact Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                Opening Hours
              </label>
              <input
                type="text"
                value={form.hours}
                onChange={(e) => updateField("hours", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A24]">
              Store Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                AYUSH / Drug Licence No.
              </label>
              <input
                type="text"
                value={form.ayushLicense}
                onChange={(e) => updateField("ayushLicense", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2A24]">
                GSTIN
              </label>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) => updateField("gstin", e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2A24]">
              Medical Disclaimer
            </label>
            <textarea
              rows={2}
              value={form.medicalDisclaimer}
              onChange={(e) => updateField("medicalDisclaimer", e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] p-3 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#2F5D3A] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F4129] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>

      {/* Admin Security: Change Password */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPwdErr("");
          setPwdMsg("");
          setChangingPwd(true);
          try {
            const res = await fetch("/api/admin/auth/change-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ currentPassword, newPassword }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              setPwdErr(data.message || "Could not update password.");
              return;
            }
            setPwdMsg(data.message || "Password updated.");
            setCurrentPassword("");
            setNewPassword("");
          } catch {
            setPwdErr("Network error while updating password.");
          } finally {
            setChangingPwd(false);
          }
        }}
        className="space-y-4 rounded-xl border border-[#E3E6E0] bg-white p-6"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#2F5D3A]" />
          <h2 className="font-serif text-xl font-semibold text-[#1F2A24]">
            Admin Security — Change Password
          </h2>
        </div>

        {pwdErr && (
          <div className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-4 py-2.5 text-sm text-[#C62828]">
            {pwdErr}
          </div>
        )}
        {pwdMsg && (
          <div className="rounded-lg border border-[#2E7D32]/30 bg-[#F2F9F3] px-4 py-2.5 text-sm text-[#1F4129]">
            {pwdMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="curr-pwd"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              Current Password
            </label>
            <input
              id="curr-pwd"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-pwd"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              New Password (min 8 chars)
            </label>
            <input
              id="new-pwd"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={changingPwd}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#2F5D3A] bg-white px-5 py-2 text-sm font-semibold text-[#2F5D3A] transition hover:bg-[#FAFAF7] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            <span>{changingPwd ? "Updating..." : "Update Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
