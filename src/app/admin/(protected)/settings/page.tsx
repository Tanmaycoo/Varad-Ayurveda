import React from "react";
import { getStoreInfo } from "@/lib/storefront-data";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreInfo();
  return <AdminSettingsClient initialSettings={settings} />;
}
