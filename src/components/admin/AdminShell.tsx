"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  storeName: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: true },
  {
    href: "/admin/products/new",
    label: "Add Product",
    icon: PlusCircle,
    exact: true,
  },
  {
    href: "/admin/products/import",
    label: "Import Excel / CSV",
    icon: FileSpreadsheet,
    exact: true,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: FolderTree,
    exact: true,
  },
  {
    href: "/admin/settings",
    label: "Store & Ad Settings",
    icon: Settings,
    exact: true,
  },
];

export function AdminShell({
  adminName,
  adminEmail,
  storeName,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8963E] text-[#1F2A24]">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-lg font-bold text-white">
              {storeName}
            </p>
            <p className="text-[11px] text-white/70">Showcase Admin</p>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#C8963E] font-semibold text-[#1F2A24]"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="mb-3 rounded-lg bg-black/15 px-3 py-2 text-xs text-white/80">
          <p className="truncate font-semibold text-white">{adminName}</p>
          <p className="truncate text-[11px] text-white/70">{adminEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFAF7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-[#1F4129] md:block">
        {navContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#1F4129]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="flex h-10 w-10 items-center justify-center rounded text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#E3E6E0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#1F2A24] hover:bg-[#FAFAF7] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#1F2A24]">
              Product Showcase Management
            </span>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E3E6E0] bg-[#FAFAF7] px-3 py-1.5 text-xs font-semibold text-[#2F5D3A] transition hover:border-[#2F5D3A]"
          >
            <span>View Live Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
