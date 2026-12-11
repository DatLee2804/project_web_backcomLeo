import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { BlogGrid } from "@/components/news/blog-grid";
import { EconomicCalendar } from "@/components/news/economic-calendar";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { getLiveBlogPosts } from "@/lib/cms";
import {
  FF_CALENDAR_SOURCE_URL,
  getEconomicCalendar,
} from "@/lib/economic-calendar";
import { constructMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata = constructMetadata({
  title: "Tin tức, Blog Phân tích & Lịch kinh tế Forex",
  description:
    "Bài viết phân tích thị trường Vàng/Forex, Blog cá nhân từ Mr Leo và Lịch kinh tế Forex trong tuần theo giờ Việt Nam (GMT+7).",
  path: "/news",
});

export default async function NewsPage() {
  const [calendarResult, blogPosts] = await Promise.all([
    getEconomicCalendar(),
    getLiveBlogPosts(),
  ]);

  const { events, error } = calendarResult;

  return (
    <div className="bg-background">
      {/* Page Hero */}
      <section className="relative overflow-hidden border-b border-line bg-background-secondary py-14 sm:py-18">
        <div className="pointer-events-none absolute inset-0 bg-trading-grid opacity-55" />
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <Badge variant="gold">BLOG &amp; ECONOMIC CALENDAR</Badge>
            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Tin tức, Blog &amp; Lịch kinh tế
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Cập nhật góc nhìn phân tích thị trường, nhật ký giao dịch cá nhân
              từ Mr Leo và theo dõi lịch tin kinh tế quan trọng trong tuần theo
              giờ Việt Nam (GMT+7).
            </p>

            {/* Quick Section Jump Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href="#blog-posts"
                className="inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-gold/15 px-4 py-2 text-xs font-bold text-gold-light transition-colors hover:bg-gold/25 sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                Blog &amp; Phân tích ({blogPosts.length})
              </a>
              <a
                href="#economic-calendar"
                className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-card px-4 py-2 text-xs font-bold text-ink-secondary transition-colors hover:border-gold/45 hover:text-gold-light sm:text-sm"
              >
                <CalendarDays className="h-4 w-4" />
                Lịch kinh tế tuần
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Blog & Market Analysis Cards */}
      <section
        id="blog-posts"
        className="scroll-mt-24 border-b border-line py-12 sm:py-16"
      >
        <div className="container">
          <SectionHeading
            eyebrow="MR LEO INSIGHTS & BLOG"
            title="Bài viết Phân tích & Blog cá nhân"
            subtitle="Góc nhìn cấu trúc thị trường Vàng/Forex, kinh nghiệm quản trị vốn và chia sẻ thực chiến từ đội ngũ Backcom Mr Leo."
            align="left"
          />

          <div className="mt-8">
            <BlogGrid posts={blogPosts} />
          </div>
        </div>
      </section>

      {/* Section 2: Forex Factory Economic Calendar */}
      <section
        id="economic-calendar"
        className="scroll-mt-24 bg-background-secondary/40 py-12 sm:py-16"
      >
        <div className="container">
          <SectionHeading
            eyebrow="ECONOMIC CALENDAR"
            title="Lịch kinh tế Forex trong tuần"
            subtitle="Theo dõi các sự kiện tin tức vĩ mô quan trọng theo giờ Việt Nam (GMT+7) để chủ động kế hoạch giao dịch."
            align="left"
          />

          <div className="mt-8">
            {error && events.length === 0 ? (
              <div className="flex items-start gap-3 rounded-card border border-danger/35 bg-danger-muted p-5 text-ink-primary">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
                <div>
                  <p className="font-semibold">
                    Tạm thời chưa tải được lịch kinh tế.
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Vui lòng thử lại sau ít phút hoặc xem trực tiếp tại{" "}
                    <a
                      href={FF_CALENDAR_SOURCE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gold-light underline"
                    >
                      Forex Factory
                    </a>
                    .
                  </p>
                </div>
              </div>
            ) : (
              <EconomicCalendar events={events} />
            )}

            <p className="mt-4 flex flex-wrap items-center gap-1 text-xs text-ink-muted">
              Nguồn dữ liệu:
              <a
                href={FF_CALENDAR_SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-secondary underline hover:text-gold-light"
              >
                Forex Factory Calendar <ExternalLink className="h-3 w-3" />
              </a>
              · Cập nhật tự động mỗi 30 phút · Số liệu chỉ mang tính tham khảo,
              không phải lời khuyên đầu tư.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
