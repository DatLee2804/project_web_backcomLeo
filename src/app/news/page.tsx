import { AlertTriangle, ExternalLink } from "lucide-react";
import { EconomicCalendar } from "@/components/news/economic-calendar";
import { Badge } from "@/components/ui/badge";
import {
  FF_CALENDAR_SOURCE_URL,
  getEconomicCalendar,
} from "@/lib/economic-calendar";
import { constructMetadata } from "@/lib/seo";

// Trang được tạo lại tối đa mỗi 30 phút, nên feed chỉ bị gọi vài lần mỗi giờ.
export const revalidate = 1800;

export const metadata = constructMetadata({
  title: "Tin tức & Lịch kinh tế Forex",
  description:
    "Lịch kinh tế Forex trong tuần theo giờ Việt Nam: các sự kiện tin tức quan trọng, mức độ ảnh hưởng, số liệu dự báo và kỳ trước cho USD, EUR, GBP, JPY, XAU…",
  path: "/news",
});

export default async function NewsPage() {
  const { events, error } = await getEconomicCalendar();

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-line bg-background-secondary py-14 sm:py-18">
        <div className="pointer-events-none absolute inset-0 bg-trading-grid opacity-55" />
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <Badge variant="gold">ECONOMIC CALENDAR</Badge>
            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink-primary sm:text-5xl">
              Tin tức &amp; Lịch kinh tế
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Theo dõi các tin tức kinh tế quan trọng trong tuần, hiển thị theo
              giờ Việt Nam (GMT+7). Tin có mức ảnh hưởng cao thường gây biến
              động mạnh cho các cặp tiền và vàng.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container">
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
      </section>
    </div>
  );
}
