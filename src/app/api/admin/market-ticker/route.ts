import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  getMarketTickerSettingsAdmin,
  saveMarketTickerSettings,
} from "@/lib/cms";
import { TRADINGVIEW_SYMBOL_PATTERN } from "@/data/market-ticker";

const settingsSchema = z.object({
  enabled: z.boolean(),
  title: z.string().trim().max(120),
  displayMode: z.enum(["cards", "tape"]),
  symbols: z
    .array(
      z.object({
        symbol: z
          .string()
          .trim()
          .transform((v) => v.toUpperCase())
          .refine((v) => TRADINGVIEW_SYMBOL_PATTERN.test(v), {
            message: "Mã phải có dạng SÀN:MÃ, ví dụ OANDA:XAUUSD",
          }),
        label: z.string().trim().min(1, "Thiếu tên hiển thị").max(60),
      })
    )
    .max(30, "Tối đa 30 mã"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getMarketTickerSettingsAdmin();
  return NextResponse.json({ settings });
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
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }
  try {
    const saved = await saveMarketTickerSettings(parsed.data);
    return NextResponse.json({ ok: true, settings: saved });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể lưu bảng giá.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
