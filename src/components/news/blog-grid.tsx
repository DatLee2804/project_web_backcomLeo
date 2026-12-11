"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import type { BlogCategory, BlogPost } from "@/types";
import { BLOG_CATEGORIES } from "@/data/blog";
import { Badge } from "@/components/ui/badge";
import { InteractiveCard } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface BlogGridProps {
  posts: BlogPost[];
}

const PAGE_SIZE = 6;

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

export function BlogGrid({ posts }: BlogGridProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "ALL" | BlogCategory
  >("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "ALL" && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inTitle = post.title.toLowerCase().includes(q);
      const inExcerpt = post.excerpt.toLowerCase().includes(q);
      const inTags = (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return inTitle || inExcerpt || inTags;
    });
  }, [posts, selectedCategory, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visiblePosts = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  React.useEffect(() => {
    setPage(1);
  }, [selectedCategory, query]);

  return (
    <div className="space-y-6">
      {/* Category Filters & Search */}
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
              selectedCategory === "ALL"
                ? "border-gold/60 bg-gold/15 text-gold-light shadow-[0_0_14px_rgba(0,194,255,0.2)]"
                : "border-line bg-card text-ink-secondary hover:border-line-strong hover:text-ink-primary"
            )}
          >
            Tất cả ({posts.length})
          </button>
          {BLOG_CATEGORIES.map((category) => {
            const count = posts.filter((p) => p.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "border-gold/60 bg-gold/15 text-gold-light shadow-[0_0_14px_rgba(0,194,255,0.2)]"
                    : "border-line bg-card text-ink-secondary hover:border-line-strong hover:text-ink-primary"
                )}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài phân tích, XAUUSD..."
            className="w-full rounded-xl border border-line-strong bg-card py-2 pl-9 pr-3.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-gold focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {visiblePosts.length === 0 ? (
        <div className="rounded-card border border-line bg-card p-10 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-ink-muted" />
          <p className="mt-3 font-heading text-base font-bold text-ink-primary">
            Chưa tìm thấy bài viết phù hợp
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Thử chọn chuyên mục khác hoặc xóa từ khóa tìm kiếm để xem toàn bộ bài
            viết.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => (
            <Link
              key={post.id}
              href={`/news/${post.slug}`}
              className="group block h-full focus:outline-none"
            >
              <InteractiveCard className="flex h-full flex-col overflow-hidden p-0">
                {/* 16:9 Cover Image */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#061120]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage || "/images/brand/og-cover.png"}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#071324] via-[#071324]/40 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                    <Badge variant="gold">{post.category}</Badge>
                    {post.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-[#04111E]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-light backdrop-blur-sm">
                        <Sparkles className="h-3 w-3" />
                        Nổi bật
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-gold/80" />
                      {formatDateVi(post.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-gold/80" />
                      {post.authorName || "Mr Leo"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold/80" />
                      {post.readTimeMinutes} phút
                    </span>
                  </div>

                  <h3 className="mt-3 line-clamp-2 font-heading text-lg font-bold leading-snug text-ink-primary transition-colors group-hover:text-gold-light">
                    {post.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                    {post.excerpt}
                  </p>

                  {post.tags && post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-line bg-[#061120] px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-line/80 pt-4 text-xs font-bold text-gold-light">
                    <span>Đọc chi tiết bài viết</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </InteractiveCard>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold/45 hover:text-gold-light disabled:opacity-40"
          >
            Trang trước
          </button>
          <span className="px-2 text-xs font-semibold text-ink-muted">
            Trang <strong className="text-ink-primary">{safePage}</strong> /{" "}
            {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold/45 hover:text-gold-light disabled:opacity-40"
          >
            Trang sau
          </button>
        </div>
      )}
    </div>
  );
}
