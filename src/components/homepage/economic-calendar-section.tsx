import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { EconomicCalendar } from "@/components/news/economic-calendar";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  FF_CALENDAR_SOURCE_URL,
  getEconomicCalendar,
} from "@/lib/economic-calendar";

/**
 * Lịch kinh tế rút gọn cho trang chủ. Dữ liệu dùng chung cache với trang /news
 * (fetch được cache 30 phút), nên không làm tăng số lần gọi feed.
 */
export async function EconomicCalendarSection() {
  const { events, error } = await getEconomicCalendar();
  // Không có dữ liệu thì ẩn hẳn section để trang chủ không bị trống/lỗi.
  if (error && events.length === 0) return null;

  return (
    <section
      id="economic-calendar"
      className="scroll-mt-24 border-b border-line py-12 sm:py-14 lg:py-16"
    >
      <div className="container">
        <SectionHeading
          eyebrow="ECONOMIC CALENDAR"
          title="TIN TỨC & LỊCH KINH TẾ TRONG TUẦN"
          subtitle="Các tin kinh tế quan trọng theo giờ Việt Nam (GMT+7). Chú ý tin ảnh hưởng cao trước khi vào lệnh."
        />
        <div className="mt-8">
          <EconomicCalendar events={events} compact />
        </div>
        <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
            Nguồn dữ liệu:
            <a
              href={FF_CALENDAR_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ink-secondary underline hover:text-gold-light"
            >
              Forex Factory Calendar <ExternalLink className="h-3 w-3" />
            </a>
            · Chỉ mang tính tham khảo.
          </p>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light hover:underline"
          >
            Xem trang Tin tức đầy đủ
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
