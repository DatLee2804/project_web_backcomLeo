import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  deleteBlogPost,
  getAllBlogPostsAdmin,
  upsertBlogPost,
} from "@/lib/cms";
import type { BlogCategory } from "@/types";

const BLOG_CATEGORY_VALUES = [
  "Phân tích thị trường",
  "Blog cá nhân",
  "Kiến thức Trading",
  "Tin hệ sinh thái",
] as const satisfies readonly BlogCategory[];

const blogPostSchema = z.object({
  id: z.string().trim().optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Đường dẫn (slug) tối thiểu 2 ký tự")
    .max(120)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (-)"
    ),
  title: z.string().trim().min(4, "Tiêu đề bài viết tối thiểu 4 ký tự").max(220),
  excerpt: z
    .string()
    .trim()
    .min(10, "Tóm tắt bài viết tối thiểu 10 ký tự")
    .max(400),
  content: z
    .string()
    .trim()
    .min(20, "Nội dung bài viết tối thiểu 20 ký tự")
    .max(40000),
  category: z.enum(BLOG_CATEGORY_VALUES),
  coverImage: z.string().trim().max(1000).optional().default(""),
  authorName: z.string().trim().min(1).max(80).default("Mr Leo"),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  readTimeMinutes: z.number().int().min(1).max(60).optional(),
  featured: z.boolean().optional().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.string().trim().optional(),
});

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(60, Math.round(words / 180)));
}

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const posts = await getAllBlogPostsAdmin();
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  const parsed = blogPostSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Dữ liệu bài viết không hợp lệ." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const nowIso = new Date().toISOString();

  try {
    const saved = await upsertBlogPost({
      id: data.id || `blog-${data.slug}`,
      slug: data.slug,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      category: data.category,
      coverImage: data.coverImage || "/images/brand/og-cover.png",
      authorName: data.authorName || "Mr Leo",
      tags: data.tags,
      readTimeMinutes: data.readTimeMinutes || estimateReadTime(data.content),
      featured: Boolean(data.featured),
      isPublished: data.isPublished,
      publishedAt: data.publishedAt || nowIso,
      updatedAt: nowIso,
    });
    return NextResponse.json({ ok: true, post: saved });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể lưu bài viết.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim();
  if (!slug) {
    return NextResponse.json(
      { error: "Thiếu slug bài viết cần xóa." },
      { status: 400 }
    );
  }

  try {
    await deleteBlogPost(slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể xóa bài viết.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
