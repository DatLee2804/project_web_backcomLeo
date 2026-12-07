/**
 * Lịch kinh tế (Economic Calendar) lấy từ feed công khai của Forex Factory
 * (nfs.faireconomy.media). Feed chỉ cung cấp dữ liệu của TUẦN HIỆN TẠI và
 * KHÔNG có cột "Actual". Feed bị giới hạn số lần tải, nên luôn fetch phía
 * server và cache (revalidate) thay vì gọi trực tiếp từ trình duyệt.
 */

export const FF_CALENDAR_FEED_URL =
  "https://nfs.faireconomy.media/ff_calendar_thisweek.json";
export const FF_CALENDAR_SOURCE_URL = "https://www.forexfactory.com/calendar";
export const CALENDAR_TIMEZONE = "Asia/Ho_Chi_Minh";
/** Thời gian cache phía server (giây). Feed được cập nhật vài lần mỗi giờ. */
export const CALENDAR_REVALIDATE_SECONDS = 1800;

export type CalendarImpact = "High" | "Medium" | "Low" | "Holiday" | "Unknown";

export interface CalendarEvent {
  id: string;
  title: string;
  currency: string;
  /** ISO 8601 gốc từ feed (có offset). */
  date: string;
  /** Epoch ms để sắp xếp. */
  timestamp: number;
  impact: CalendarImpact;
  forecast: string;
  previous: string;
  actual: string;
}

export interface CalendarResult {
  events: CalendarEvent[];
  fetchedAt: string;
  error: string | null;
}

interface RawFeedEvent {
  title?: unknown;
  country?: unknown;
  date?: unknown;
  impact?: unknown;
  forecast?: unknown;
  previous?: unknown;
  actual?: unknown;
}

const IMPACTS: CalendarImpact[] = ["High", "Medium", "Low", "Holiday"];

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeFeed(raw: unknown): CalendarEvent[] {
  if (!Array.isArray(raw)) return [];

  const events: CalendarEvent[] = [];
  raw.forEach((item: RawFeedEvent, index) => {
    if (!item || typeof item !== "object") return;
    const date = str(item.date);
    const timestamp = Date.parse(date);
    const title = str(item.title);
    if (!title || Number.isNaN(timestamp)) return;

    const impactRaw = str(item.impact);
    const impact = (IMPACTS as string[]).includes(impactRaw)
      ? (impactRaw as CalendarImpact)
      : "Unknown";

    events.push({
      id: `${timestamp}-${index}`,
      title,
      currency: str(item.country).toUpperCase(),
      date,
      timestamp,
      impact,
      forecast: str(item.forecast),
      previous: str(item.previous),
      actual: str(item.actual),
    });
  });

  return events.sort((a, b) => a.timestamp - b.timestamp);
}

export async function getEconomicCalendar(): Promise<CalendarResult> {
  const fetchedAt = new Date().toISOString();
  try {
    const res = await fetch(FF_CALENDAR_FEED_URL, {
      next: { revalidate: CALENDAR_REVALIDATE_SECONDS },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return { events: [], fetchedAt, error: `HTTP ${res.status}` };
    }
    // Khi bị giới hạn tần suất, feed có thể trả về trang HTML thay vì JSON.
    const text = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      return { events: [], fetchedAt, error: "Feed không trả về JSON hợp lệ" };
    }
    return { events: normalizeFeed(json), fetchedAt, error: null };
  } catch (err) {
    return {
      events: [],
      fetchedAt,
      error: err instanceof Error ? err.message : "Không thể tải dữ liệu",
    };
  }
}
