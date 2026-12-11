"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { BlogCategory, BlogPost } from "@/types";
import { BLOG_CATEGORIES } from "@/data/blog";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BlogManagerProps {
  initialPosts: BlogPost[];
}

function slugifyVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 96);
}

function formatDateVi(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(ts);
}

interface FormState {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  coverImage: string;
  authorName: string;
  tagsText: string;
  featured: boolean;
  isPublished: boolean;
  publishedAt: string;
}

function createEmptyForm(): FormState {
  return {
    id: "",
    slug: "",
    title: "",
    excerpt: "",
    content: "",
    category: "Phân tích thị trường",
    coverImage: "",
    authorName: "Mr Leo",
    tagsText: "",
    featured: false,
    isPublished: true,
    publishedAt: "",
  };
}

function postToForm(post: BlogPost): FormState {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    category: post.category,
    coverImage: post.coverImage,
    authorName: post.authorName || "Mr Leo",
    tagsText: (post.tags || []).join(", "),
    featured: Boolean(post.featured),
    isPublished: post.isPublished !== false,
    publishedAt: post.publishedAt,
  };
}

export function BlogManager({ initialPosts }: BlogManagerProps) {
  const [posts, setPosts] = React.useState<BlogPost[]>(initialPosts);
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [isEditingExisting, setIsEditingExisting] = React.useState(false);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [form, setForm] = React.useState<FormState>(createEmptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deletingSlug, setDeletingSlug] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const openCreate = () => {
    setForm(createEmptyForm());
    setIsEditingExisting(false);
    setSlugTouched(false);
    setMessage(null);
    setEditorOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setForm(postToForm(post));
    setIsEditingExisting(true);
    setSlugTouched(true);
    setMessage(null);
    setEditorOpen(true);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: !slugTouched && !isEditingExisting ? slugifyVi(title) : prev.slug,
    }));
  };

  const appendTemplate = (snippet: string) => {
    setForm((prev) => ({
      ...prev,
      content: prev.content ? `${prev.content}\n\n${snippet}` : snippet,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const tags = form.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    try {
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id || undefined,
          slug: form.slug.trim(),
          title: form.title.trim(),
          excerpt: form.excerpt.trim(),
          content: form.content.trim(),
          category: form.category,
          coverImage: form.coverImage.trim(),
          authorName: form.authorName.trim() || "Mr Leo",
          tags,
          featured: form.featured,
          isPublished: form.isPublished,
          publishedAt: form.publishedAt || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        post?: BlogPost;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.post) {
        setMessage({
          type: "error",
          text: data.error || "Không thể lưu bài viết.",
        });
        return;
      }

      const savedPost = data.post;
      setPosts((prev) => {
        const next = prev.filter(
          (p) => p.slug !== savedPost.slug && p.id !== savedPost.id
        );
        return [savedPost, ...next].sort(
          (a, b) =>
            (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
        );
      });

      setMessage({
        type: "success",
        text: isEditingExisting
          ? "Đã cập nhật bài viết thành công!"
          : "Đã đăng bài viết mới lên mục Tin tức & Blog!",
      });
      setEditorOpen(false);
    } catch {
      setMessage({
        type: "error",
        text: "Lỗi kết nối máy chủ khi lưu bài viết.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!window.confirm(`Xóa bài viết "${post.title}"?`)) return;
    setDeletingSlug(post.slug);
    setMessage(null);
    try {
      const res = await fetch(
        `/api/admin/blog?slug=${encodeURIComponent(post.slug)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMessage({
          type: "error",
          text: data.error || "Không thể xóa bài viết.",
        });
        return;
      }
      setPosts((prev) => prev.filter((p) => p.slug !== post.slug));
      setMessage({ type: "success", text: `Đã xóa bài viết "${post.title}".` });
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi xóa bài viết." });
    } finally {
      setDeletingSlug(null);
    }
  };

  const publishedCount = posts.filter((p) => p.isPublished !== false).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="gold">BLOG &amp; MARKET ANALYSIS CMS</Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold text-ink-primary sm:text-3xl">
            Quản lý Bài viết Blog &amp; Phân tích
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Viết và đăng bài phân tích thị trường, nhật ký giao dịch hoặc Blog
            cá nhân hiển thị dạng thẻ ngay trong trang{" "}
            <Link
              href="/news"
              target="_blank"
              className="text-gold-light underline"
            >
              /news (Tin tức)
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs text-ink-secondary">
            Đang hiển thị:{" "}
            <strong className="text-gold-light">
              {publishedCount}/{posts.length}
            </strong>{" "}
            bài
          </div>
          <Button variant="primary" size="md" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Viết bài mới
          </Button>
        </div>
      </div>

      {message && (
        <div
          className={
            message.type === "success"
              ? "flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm text-success"
              : "rounded-xl border border-danger/40 bg-danger-muted px-4 py-3 text-sm text-danger"
          }
        >
          {message.type === "success" && (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Editor Modal / Inline Card */}
      {editorOpen && (
        <Card className="border-gold/45 p-6 shadow-gold">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink-primary">
                {isEditingExisting ? "Chỉnh sửa bài viết" : "Soạn bài viết Blog mới"}
              </h2>
              <p className="text-xs text-ink-muted">
                Hỗ trợ ảnh bìa 16:9, phân loại chuyên mục, tiêu đề mục (##) và
                danh sách gạch đầu dòng (- ).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-card-hover hover:text-ink-primary"
              aria-label="Đóng trình soạn thảo"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Tiêu đề bài viết *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="VD: Phân tích xu hướng Vàng XAUUSD tuần này & kế hoạch giao dịch"
                  className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Đường dẫn (Slug) *
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }));
                  }}
                  placeholder="phan-tich-vang-xauusd-tuan-nay"
                  className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 font-mono text-xs text-gold-light placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-ink-muted">
                  URL: /news/{form.slug || "slug-bai-viet"}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Chuyên mục *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value as BlogCategory,
                    }))
                  }
                  className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
                >
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Tác giả
                </label>
                <input
                  type="text"
                  value={form.authorName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, authorName: e.target.value }))
                  }
                  placeholder="Mr Leo"
                  className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 text-sm text-ink-primary focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Thẻ Tags (cách nhau bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, tagsText: e.target.value }))
                  }
                  placeholder="XAUUSD, Phân tích kỹ thuật, Quản lý vốn"
                  className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <ImageUploadField
              label="Ảnh bìa bài viết (Tỉ lệ ngang 16:9 đẹp nhất)"
              value={form.coverImage}
              onChange={(url) =>
                setForm((prev) => ({ ...prev, coverImage: url }))
              }
              folder="blog"
              helperText="Tải ảnh trực tiếp từ máy hoặc dán URL ảnh. Nếu để trống sẽ dùng ảnh bìa thương hiệu mặc định."
            />

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Mô tả ngắn (hiển thị ngoài thẻ bài viết) *
              </label>
              <textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, excerpt: e.target.value }))
                }
                placeholder="Tóm tắt ngắn gọn 1-2 câu về nội dung phân tích hoặc góc nhìn chính của bài viết..."
                className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Nội dung chi tiết bài viết *
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => appendTemplate("## Tiêu đề mục mới")}
                    className="rounded-lg border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink-secondary hover:border-gold/45 hover:text-gold-light"
                  >
                    + Tiêu đề mục (##)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      appendTemplate("- Điểm phân tích 1\n- Điểm phân tích 2")
                    }
                    className="rounded-lg border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink-secondary hover:border-gold/45 hover:text-gold-light"
                  >
                    + Danh sách (-)
                  </button>
                </div>
              </div>
              <textarea
                required
                rows={11}
                value={form.content}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder="Viết nội dung bài phân tích hoặc chia sẻ cá nhân tại đây...&#10;&#10;Dùng ## ở đầu dòng để tạo tiêu đề mục lớn.&#10;Dùng - ở đầu dòng để tạo danh sách gạch đầu dòng."
                className="w-full rounded-xl border border-line-strong bg-[#050C17] px-3.5 py-3 text-sm leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-primary">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isPublished: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#00C2FF]"
                  />
                  Đăng công khai trên mục Tin tức
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-primary">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        featured: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#00C2FF]"
                  />
                  <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                  Gắn nhãn Bài viết Nổi bật
                </label>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setEditorOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? "Đang lưu..." : "Lưu & Đăng bài"}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Posts List */}
      {posts.length === 0 ? (
        <Card className="p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-ink-muted" />
          <p className="mt-3 font-heading text-base font-bold text-ink-primary">
            Chưa có bài viết Blog nào
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Bấm nút &ldquo;Viết bài mới&rdquo; để đăng bài phân tích đầu tiên
            lên trang Tin tức.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="flex flex-col overflow-hidden border-line-strong"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#061120]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImage || "/images/brand/og-cover.png"}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <Badge variant="gold">{post.category}</Badge>
                  {post.featured && <Badge variant="success">Nổi bật</Badge>}
                </div>
                <div className="absolute right-3 top-3">
                  {post.isPublished !== false ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-[#04111E]/90 px-2 py-0.5 text-[10px] font-bold text-success backdrop-blur-sm">
                      <Eye className="h-3 w-3" /> Công khai
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-[#04111E]/90 px-2 py-0.5 text-[10px] font-bold text-ink-muted backdrop-blur-sm">
                      <EyeOff className="h-3 w-3" /> Bản nháp
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDateVi(post.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {post.readTimeMinutes} phút đọc
                  </span>
                </div>

                <h3 className="mt-2 line-clamp-2 font-heading text-base font-bold text-ink-primary">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                  {post.excerpt}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3.5">
                  <Link
                    href={`/news/${post.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gold-light hover:underline"
                  >
                    Xem bài
                    <ExternalLink className="h-3 w-3" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(post)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Sửa
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={deletingSlug === post.slug}
                      onClick={() => handleDelete(post)}
                      className="text-danger hover:bg-danger-muted hover:text-danger"
                    >
                      {deletingSlug === post.slug ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
