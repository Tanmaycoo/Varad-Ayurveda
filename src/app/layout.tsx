import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";
import { getCategories, getStoreInfo } from "@/lib/storefront-data";
import { PublicLayoutChrome } from "@/components/PublicLayoutChrome";
import { LanguageProvider } from "@/context/LanguageContext";
import { getServerLang } from "@/lib/i18n-server";
import { localizeStoreInfo } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [rawStore, lang] = await Promise.all([
    getStoreInfo(),
    getServerLang(),
  ]);
  const store = localizeStoreInfo(rawStore, lang);
  return {
    title:
      lang === "mr"
        ? `${store.name} — पारंपरिक आयुर्वेदिक औषधे आणि संग्रह`
        : `${store.name} — Classical Ayurvedic Formulations & Herbal Showcase`,
    description: store.heroSubtitle,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [storeInfo, categories, lang] = await Promise.all([
    getStoreInfo(),
    getCategories(),
    getServerLang(),
  ]);

  return (
    <html
      lang={lang}
      className={`${inter.variable} ${cormorant.variable} ${devanagari.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1F2A24] antialiased">
        <LanguageProvider initialLang={lang}>
          <PublicLayoutChrome storeInfo={storeInfo} categories={categories}>
            {children}
          </PublicLayoutChrome>
        </LanguageProvider>
      </body>
    </html>
  );
}
