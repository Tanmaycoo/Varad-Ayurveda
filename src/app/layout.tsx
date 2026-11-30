import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { getCategories, getStoreInfo } from "@/lib/storefront-data";
import { PublicLayoutChrome } from "@/components/PublicLayoutChrome";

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

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStoreInfo();
  return {
    title: `${store.name} — Classical Ayurvedic Formulations & Herbal Showcase`,
    description: store.heroSubtitle,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [storeInfo, categories] = await Promise.all([
    getStoreInfo(),
    getCategories(),
  ]);

  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1F2A24] antialiased">
        <PublicLayoutChrome storeInfo={storeInfo} categories={categories}>
          {children}
        </PublicLayoutChrome>
      </body>
    </html>
  );
}
