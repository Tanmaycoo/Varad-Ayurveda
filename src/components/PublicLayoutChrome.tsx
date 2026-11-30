"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { Category, StoreInfo } from "@/types/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface PublicLayoutChromeProps {
  storeInfo: StoreInfo;
  categories: Category[];
  children: React.ReactNode;
}

export function PublicLayoutChrome({
  storeInfo,
  categories,
  children,
}: PublicLayoutChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar storeInfo={storeInfo} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer storeInfo={storeInfo} categories={categories} />
    </>
  );
}
