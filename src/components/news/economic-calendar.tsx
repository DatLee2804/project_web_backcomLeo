"use client";

import * as React from "react";
import { CalendarDays, Clock, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CalendarEvent, CalendarImpact } from "@/lib/economic-calendar";

const TIMEZONE = "Asia/Ho_Chi_Minh";

const IMPACT_META: Record<
  CalendarImpact,
  { label: string; bar: string; text: string }
> = {
  High: { label: "Cao", bar: "bg-danger", text: "text-danger" },
  Medium: { label: "Trung bình", bar: "bg-[#FF9F43]", text: "text-[#FF9F43]" },
  Low: { label: "Thấp", bar: "bg-vip", text: "text-vip" },
  Holiday: { label: "Ngày lễ", bar: "bg-ink-muted", text: "text-ink-muted" },
  Unknown: { label: "—", bar: "bg-line", text: "text-ink-muted" },
};

const IMPACT_FILTERS: CalendarImpact[] = ["High", "Medium", "Low", "Holiday"];

const dayKeyFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayLabelFmt = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIMEZONE,
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
});
const timeFmt = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function ImpactIcon({ impact }: { impact: CalendarImpact }) {
  const meta = IMPACT_META[impact];
  const level =
    impact === "High" ? 3 : impact === "Medium" ? 2 : impact === "Low" ? 1 : 0;
  return (
    <span
      className="inline-flex h-4 items-end gap-[2px]"
      title={`Mức ảnh hưởng: ${meta.label}`}
      aria-label={`Mức ảnh hưởng: ${meta.label}`}
    >
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={cn(
            "w-[4px] rounded-[1px]",
            n === 1 ? "h-2" : n === 2 ? "h-3" : "h-4",
            impact === "Holiday"
              ? "bg-ink-muted/70"
              : n <= level
                ? meta.bar
                : "bg-line"
          )}
        />
      ))}
    </span>
  );
}

function ValueCell({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <td
      className={cn(
        "whitespace-nowrap px-3 py-2.5 text-right font-mono text-[13px] tabular-nums",
        value ? "text-ink-primary" : "text-ink-muted",
        className
      )}
    >
      {value || ""}
    </td>
  );
}

interface EconomicCalendarProps {
  events: CalendarEvent[];
  /** Giới hạn chiều cao bảng (cuộn bên trong) và tự cuộn tới tin sắp diễn ra. */
  compact?: boolean;
}

export function EconomicCalendar({
  events,
  compact = false,
}: EconomicCalendarProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const currencies = React.useMemo(
    () => Array.from(new Set(events.map((e) => e.currency))).sort(),
    [events]
  );

  const [impacts, setImpacts] = React.useState<Set<CalendarImpact>>(
    () => new Set<CalendarImpact>(["High", "Medium", "Low", "Holiday"])
  );
  const [selectedCurrencies, setSelectedCurrencies] = React.useState<
    Set<string>
  >(() => new Set());
  const [range, setRange] = React.useState<"week" | "today">("week");
  // "now" chỉ có sau khi mount để tránh lệch HTML giữa server và client.
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Feed công khai thường không có cột "Actual"; chỉ hiện cột khi có dữ liệu.
  const hasActual = React.useMemo(() => events.some((e) => e.actual), [events]);
  const colCount = hasActual ? 8 : 7;

  const todayKey = now !== null ? dayKeyFmt.format(now) : null;

  const filtered = React.useMemo(
    () =>
      events.filter((e) => {
        if (!impacts.has(e.impact) && e.impact !== "Unknown") return false;
        if (selectedCurrencies.size > 0 && !selectedCurrencies.has(e.currency))
          return false;
        if (range === "today" && todayKey && dayKeyFmt.format(e.timestamp) !== todayKey)
          return false;
        return true;
      }),
    [events, impacts, selectedCurrencies, range, todayKey]
  );

  const nextUpId = React.useMemo(() => {
    if (now === null) return null;
    return filtered.find((e) => e.timestamp >= now)?.id ?? null;
  }, [filtered, now]);

  // Ở chế độ compact, cuộn bảng tới tin sắp diễn ra (chỉ cuộn trong khung bảng).
  React.useEffect(() => {
    if (!compact || !nextUpId || !scrollRef.current) return;
    const container = scrollRef.current;
    const row = container.querySelector<HTMLElement>(
      `[data-event-id="${nextUpId}"]`
    );
    if (row) {
      container.scrollTop = Math.max(0, row.offsetTop - 48);
    }
  }, [compact, nextUpId]);

  const groups = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of filtered) {
      const key = dayKeyFmt.format(e.timestamp);
      const list = map.get(key);
      if (list) list.push(e);
      else map.set(key, [e]);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const toggleImpact = (impact: CalendarImpact) =>
    setImpacts((prev) => {
      const next = new Set(prev);
      if (next.has(impact)) next.delete(impact);
      else next.add(impact);
      return next;
    });

  const toggleCurrency = (cur: string) =>
    setSelectedCurrencies((prev) => {
      const next = new Set(prev);
      if (next.has(cur)) next.delete(cur);
      else next.add(cur);
      return next;
    });

  return (
    <div className="space-y-4">
      {/* Bộ lọc */}
      <div className="flex flex-col gap-3 rounded-card border border-line bg-card/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="h-4 w-4 text-gold" />
          {(["week", "today"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                range === r
                  ? "border-gold/60 bg-gold/15 text-gold-light"
                  : "border-line text-ink-secondary hover:text-ink-primary"
              )}
            >
              {r === "week" ? "Cả tuần" : "Hôm nay"}
            </button>
          ))}
          <span className="mx-2 hidden h-4 w-px bg-line sm:inline-block" />
          <Filter className="h-4 w-4 text-gold" />
          {IMPACT_FILTERS.map((impact) => (
            <button
              key={impact}
              type="button"
              onClick={() => toggleImpact(impact)}
              aria-pressed={impacts.has(impact)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                impacts.has(impact)
                  ? "border-gold/40 bg-[#0B1B30] text-ink-primary"
                  : "border-line text-ink-muted line-through"
              )}
            >
              <ImpactIcon impact={impact} />
              {IMPACT_META[impact].label}
            </button>
          ))}
        </div>
        {currencies.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-ink-muted">Tiền tệ:</span>
            <button
              type="button"
              onClick={() => setSelectedCurrencies(new Set())}
              className={cn(
                "rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors",
                selectedCurrencies.size === 0
                  ? "border-gold/60 bg-gold/15 text-gold-light"
                  : "border-line text-ink-secondary hover:text-ink-primary"
              )}
            >
              TẤT CẢ
            </button>
            {currencies.map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => toggleCurrency(cur)}
                aria-pressed={selectedCurrencies.has(cur)}
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors",
                  selectedCurrencies.has(cur)
                    ? "border-gold/60 bg-gold/15 text-gold-light"
                    : "border-line text-ink-secondary hover:text-ink-primary"
                )}
              >
                {cur}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bảng lịch */}
      <div
        ref={scrollRef}
        className={cn(
          "relative overflow-x-auto rounded-card border border-line bg-card/60",
          compact && "max-h-[520px] overflow-y-auto"
        )}
      >
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="sticky top-0 z-10 border-b border-line bg-[#0B1B30] text-[11px] uppercase tracking-wider text-ink-secondary">
              <th className="px-3 py-2.5 text-left font-semibold">Ngày</th>
              <th className="px-3 py-2.5 text-left font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Giờ VN
                </span>
              </th>
              <th className="px-3 py-2.5 text-left font-semibold">Tiền tệ</th>
              <th className="px-3 py-2.5 text-left font-semibold">Ảnh hưởng</th>
              <th className="px-3 py-2.5 text-left font-semibold">Sự kiện</th>
              {hasActual && (
                <th className="px-3 py-2.5 text-right font-semibold">Thực tế</th>
              )}
              <th className="px-3 py-2.5 text-right font-semibold">Dự báo</th>
              <th className="px-3 py-2.5 text-right font-semibold">Trước đó</th>
            </tr>
          </thead>
          <tbody>
            {groups.length === 0 && (
              <tr>
                <td
                  colSpan={colCount}
                  className="px-3 py-10 text-center text-ink-secondary"
                >
                  Không có sự kiện phù hợp với bộ lọc.
                </td>
              </tr>
            )}
            {groups.map(([dayKey, dayEvents]) => {
              const isToday = dayKey === todayKey;
              return dayEvents.map((e, i) => {
                const time = timeFmt.format(e.timestamp);
                const prevTime =
                  i > 0 ? timeFmt.format(dayEvents[i - 1].timestamp) : null;
                const isPast = now !== null && e.timestamp < now;
                const isNext = e.id === nextUpId;
                return (
                  <tr
                    key={e.id}
                    data-event-id={e.id}
                    className={cn(
                      "border-b border-line/60 transition-colors hover:bg-card-hover/60",
                      i === 0 && "border-t border-t-line",
                      isToday && "bg-gold/[0.04]",
                      isNext && "bg-gold/10",
                      isPast && "opacity-70"
                    )}
                  >
                    {i === 0 ? (
                      <td
                        rowSpan={dayEvents.length}
                        className={cn(
                          "w-28 border-r border-line/60 px-3 py-2.5 align-top text-xs font-semibold capitalize",
                          isToday ? "text-gold-light" : "text-ink-secondary"
                        )}
                      >
                        {dayLabelFmt.format(e.timestamp)}
                        {isToday && (
                          <span className="mt-1 block text-[10px] uppercase tracking-wider text-gold">
                            Hôm nay
                          </span>
                        )}
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px] tabular-nums text-ink-secondary">
                      {isNext && (
                        <span className="mr-1 text-gold" aria-label="Sắp diễn ra">
                          ▶
                        </span>
                      )}
                      {time !== prevTime || isNext ? time : ""}
                    </td>
                    <td className="px-3 py-2.5 text-xs font-bold text-ink-primary">
                      {e.currency}
                    </td>
                    <td className="px-3 py-2.5">
                      <ImpactIcon impact={e.impact} />
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2.5 text-ink-primary",
                        e.impact === "High" && "font-semibold"
                      )}
                    >
                      {e.title}
                    </td>
                    {hasActual && (
                      <ValueCell value={e.actual} className="font-bold" />
                    )}
                    <ValueCell value={e.forecast} />
                    <ValueCell value={e.previous} />
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
