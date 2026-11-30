import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getStoreInfo } from "@/lib/storefront-data";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const storeInfo = await getStoreInfo();

  return (
    <AdminShell
      adminName={session.name}
      adminEmail={session.email}
      storeName={storeInfo.name}
    >
      {children}
    </AdminShell>
  );
}
