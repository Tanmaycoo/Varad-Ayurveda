"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { Category, StoreInfo } from "@/types/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { localizeStoreInfo } from "@/lib/i18n";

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
  const { lang } = useLanguage();

  if (isAdmin) {
    return <>{children}</>;
  }

  const localizedStore = localizeStoreInfo(storeInfo, lang);

  return (
    <>
      <Navbar storeInfo={localizedStore} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer storeInfo={localizedStore} categories={categories} />
    </>
  );
}
