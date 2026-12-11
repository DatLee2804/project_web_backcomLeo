import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import {
  getAllBlogPostsAdmin,
  getAllLeadsAdmin,
  getCmsStorageInfo,
} from "@/lib/cms";
import { AdminShell } from "@/components/admin/admin-shell";
import { BlogManager } from "@/components/admin/blog-manager";
import { constructMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = constructMetadata({
  title: "Quản lý Blog & Bài viết Phân tích",
  description:
    "Viết bài phân tích thị trường, nhật ký giao dịch và blog cá nhân hiển thị trong mục Tin tức.",
  path: "/admin/blog",
  noIndex: true,
});

export default async function AdminBlogPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }

  const [storageInfo, posts, leads] = await Promise.all([
    getCmsStorageInfo(),
    getAllBlogPostsAdmin(),
    getAllLeadsAdmin(),
  ]);

  const newLeadsCount = leads.filter((l) => l.status === "new").length;

  return (
    <AdminShell
      storageMode={storageInfo.mode}
      supabaseReady={storageInfo.supabaseReady}
      newLeadsCount={newLeadsCount}
    >
      <BlogManager initialPosts={posts} />
    </AdminShell>
  );
}
