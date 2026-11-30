"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Invalid email or password.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAF7] px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-[#E3E6E0] bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2F5D3A] text-white">
            <Leaf className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#1F2A24]">
            Admin Sign In
          </h1>
          <p className="mt-1 text-sm text-[#6B756F]">
            Manage advertised Ayurvedic formulations, categories, and store info.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#C62828]/30 bg-[#FFF5F5] px-3.5 py-2.5 text-sm text-[#C62828]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vanavedaayurveda.in"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-[#1F2A24]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3.5 text-sm text-[#1F2A24] focus:border-[#2F5D3A] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#2F5D3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F4129] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#E3E6E0] pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#2F5D3A] hover:underline"
          >
            ← Back to Public Showcase Website
          </Link>
        </div>
      </div>
    </div>
  );
}
