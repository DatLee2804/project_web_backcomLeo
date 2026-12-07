import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getAllLeadsAdmin,
  getCmsStorageInfo,
  getMarketTickerSettingsAdmin,
} from "@/lib/cms";
import { AdminShell } from "@/components/admin/admin-shell";
import { MarketTickerManager } from "@/components/admin/market-ticker-manager";
import { constructMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = constructMetadata({
  title: "Quản lý Bảng giá Thị trường — Admin",
  description: "Chọn các mã Vàng, BTC, Dầu, chỉ số… hiển thị trên trang chủ.",
  path: "/admin/market-ticker",
  noIndex: true,
});

export default async function AdminMarketTickerPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }

  const [storageInfo, settings, leads] = await Promise.all([
    getCmsStorageInfo(),
    getMarketTickerSettingsAdmin(),
    getAllLeadsAdmin(),
  ]);

  return (
    <AdminShell
      storageMode={storageInfo.mode}
      supabaseReady={storageInfo.supabaseReady}
      newLeadsCount={leads.filter((l) => l.status === "new").length}
    >
      <MarketTickerManager initialSettings={settings} />
    </AdminShell>
  );
}
