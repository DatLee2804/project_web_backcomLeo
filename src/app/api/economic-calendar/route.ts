import { NextResponse } from "next/server";
import {
  CALENDAR_REVALIDATE_SECONDS,
  getEconomicCalendar,
} from "@/lib/economic-calendar";

export const revalidate = 1800;

/** JSON đã chuẩn hóa, dùng cho widget hoặc trang khác nếu cần. */
export async function GET() {
  const data = await getEconomicCalendar();
  return NextResponse.json(data, {
    status: data.error && data.events.length === 0 ? 502 : 200,
    headers: {
      "Cache-Control": `public, s-maxage=${CALENDAR_REVALIDATE_SECONDS}, stale-while-revalidate=${CALENDAR_REVALIDATE_SECONDS}`,
    },
  });
}
