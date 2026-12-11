import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MessageSquare,
  Tag,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, InteractiveCard } from "@/components/ui/card";
import { getLiveBlogPostBySlug, getLiveBlogPosts } from "@/lib/cms";
import { constructMetadata, SITE_CONFIG } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export async function generateStaticParams() {
  const posts = await getLiveBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getLiveBlogPostBySlug(slug);
  if (!post) {
    return constructMetadata({
      title: "Không tìm thấy bài viết",
      description: "Bài viết không tồn tại hoặc đã bị gỡ.",
      path: `/news/${slug}`,
      noIndex: true,
    });
  }

  const base = constructMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/news/${post.slug}`,
  });

  if (post.coverImage) {
    return {
      ...base,
      openGraph: {
        ...base.openGraph,
        type: "article",
        images: [{ url: post.coverImage, alt: post.title }],
      },
      twitter: {
        ...base.twitter,
        images: [post.coverImage],
      },
    };
  }

  return base;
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

function renderContentBlocks(content: string) {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="mt-8 font-heading text-xl font-bold text-ink-primary sm:text-2xl"
        >
          {block.replace(/^##\s+/, "")}
        </h2>
      );
    }

    if (block.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="mt-6 font-heading text-lg font-bold text-gold-light"
        >
          {block.replace(/^###\s+/, "")}
        </h3>
      );
    }

    const lines = block.split("\n").map((l) => l.trim());
    const isBulletList = lines.every(
      (l) => l.startsWith("- ") || l.startsWith("• ") || l.startsWith("* ")
    );

    if (isBulletList) {
      return (
        <ul key={idx} className="my-4 space-y-2.5 pl-1">
          {lines.map((line, lineIdx) => (
            <li
              key={lineIdx}
              className="flex items-start gap-2.5 text-base leading-relaxed text-ink-secondary"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light shadow-[0_0_8px_#5CE6FF]" />
              <span>{line.replace(/^[-•*]\s+/, "")}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p
        key={idx}
        className="my-4 whitespace-pre-line text-base leading-relaxed text-ink-secondary"
      >
        {block}
      </p>
    );
  });
}

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getLiveBlogPostBySlug(slug),
    getLiveBlogPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="bg-background">
      {/* Article Header */}
      <section className="relative overflow-hidden border-b border-line bg-background-secondary py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-trading-grid opacity-55" />
        <div className="container relative z-10 max-w-4xl">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-semibold text-ink-secondary transition-colors hover:text-gold-light sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Tin tức &amp; Blog
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="gold">{post.category}</Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Calendar className="h-3.5 w-3.5 text-gold/80" />
              {formatDateVi(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <User className="h-3.5 w-3.5 text-gold/80" />
              {post.authorName || "Mr Leo"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Clock className="h-3.5 w-3.5 text-gold/80" />
              {post.readTimeMinutes} phút đọc
            </span>
          </div>

          <h1 className="mt-4 font-heading text-2xl font-extrabold leading-tight text-ink-primary sm:text-4xl">
            {post.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            {post.excerpt}
          </p>
        </div>
      </section>

      {/* Article Body */}
      <article className="py-10 sm:py-14">
        <div className="container max-w-4xl">
          {/* 16:9 Cover Image */}
          <div className="overflow-hidden rounded-2xl bg-[#061120] shadow-card">
            <div className="aspect-video w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage || "/images/brand/og-cover.png"}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Content */}
          <div className="mt-8">{renderContentBlocks(post.content)}</div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
              <Tag className="h-4 w-4 text-gold" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line-strong bg-card px-3 py-1 text-xs font-semibold text-ink-secondary"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Disclaimer + CTA */}
          <Card className="mt-10 border-gold/30 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-heading text-lg font-bold text-ink-primary">
                  Thảo luận &amp; nhận hỗ trợ cùng Mr Leo
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  Nội dung bài viết mang tính chia sẻ góc nhìn và kiến thức giao
                  dịch, không phải lời khuyên đầu tư tài chính.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                <a
                  href={SITE_CONFIG.zaloPersonalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "primary", size: "sm" }),
                    "rounded-xl"
                  )}
                >
                  <MessageSquare className="h-4 w-4" />
                  Nhắn Zalo Mr Leo
                </a>
                <Link
                  href="/brokers"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "rounded-xl"
                  )}
                >
                  Xem sàn Backcom
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </article>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-line bg-background-secondary/40 py-12">
          <div className="container max-w-5xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-ink-primary sm:text-2xl">
                Bài viết khác từ Mr Leo
              </h2>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-bold text-gold-light hover:underline sm:text-sm"
              >
                Xem tất cả
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Link key={rel.id} href={`/news/${rel.slug}`} className="group">
                  <InteractiveCard className="flex h-full flex-col overflow-hidden p-0">
                    <div className="aspect-video w-full overflow-hidden bg-[#061120]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rel.coverImage || "/images/brand/og-cover.png"}
                        alt={rel.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <Badge variant="gold" className="w-fit">
                        {rel.category}
                      </Badge>
                      <h3 className="mt-2.5 line-clamp-2 font-heading text-sm font-bold text-ink-primary group-hover:text-gold-light">
                        {rel.title}
                      </h3>
                      <span className="mt-auto pt-3 text-[11px] text-ink-muted">
                        {formatDateVi(rel.publishedAt)} · {rel.readTimeMinutes}{" "}
                        phút đọc
                      </span>
                    </div>
                  </InteractiveCard>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
