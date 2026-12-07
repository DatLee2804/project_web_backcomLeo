"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { MarketTickerSettings } from "@/types";
import {
  MARKET_SYMBOL_PRESETS,
  TRADINGVIEW_SYMBOL_PATTERN,
} from "@/data/market-ticker";
import { TradingViewTicker } from "@/components/market/tradingview-ticker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MAX_SYMBOLS = 30;
const inputClass =
  "h-10 w-full rounded-input border border-line-strong bg-background-secondary px-3 text-xs text-ink-primary";

export function MarketTickerManager({
  initialSettings,
}: {
  initialSettings: MarketTickerSettings;
}) {
  const router = useRouter();
  const [settings, setSettings] = React.useState<MarketTickerSettings>(() =>
    structuredClone(initialSettings)
  );
  const [customSymbol, setCustomSymbol] = React.useState("");
  const [customLabel, setCustomLabel] = React.useState("");
  const [customError, setCustomError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const selected = new Set(settings.symbols.map((s) => s.symbol));
  const groups = Array.from(new Set(MARKET_SYMBOL_PRESETS.map((p) => p.group)));

  const update = (patch: Partial<MarketTickerSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const addSymbol = (symbol: string, label: string) => {
    if (selected.has(symbol) || settings.symbols.length >= MAX_SYMBOLS) return;
    update({ symbols: [...settings.symbols, { symbol, label }] });
  };

  const removeSymbol = (index: number) =>
    update({ symbols: settings.symbols.filter((_, i) => i !== index) });

  const moveSymbol = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= settings.symbols.length) return;
    const next = [...settings.symbols];
    [next[index], next[target]] = [next[target], next[index]];
    update({ symbols: next });
  };

  const renameSymbol = (index: number, label: string) =>
    update({
      symbols: settings.symbols.map((s, i) => (i === index ? { ...s, label } : s)),
    });

  const handleAddCustom = () => {
    const symbol = customSymbol.trim().toUpperCase();
    if (!TRADINGVIEW_SYMBOL_PATTERN.test(symbol)) {
      setCustomError("Mã phải có dạng SÀN:MÃ, ví dụ OANDA:XAUUSD hoặc BINANCE:BTCUSDT.");
      return;
    }
    if (selected.has(symbol)) {
      setCustomError("Mã này đã có trong danh sách.");
      return;
    }
    if (settings.symbols.length >= MAX_SYMBOLS) {
      setCustomError(`Tối đa ${MAX_SYMBOLS} mã.`);
      return;
    }
    addSymbol(symbol, customLabel.trim() || symbol.split(":")[1]);
    setCustomSymbol("");
    setCustomLabel("");
    setCustomError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/market-ticker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        settings?: MarketTickerSettings;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.error || "Không thể lưu bảng giá." });
      } else {
        if (data.settings) setSettings(data.settings);
        setFeedback({
          type: "ok",
          text: "Đã lưu! Bảng giá trên trang chủ đã được cập nhật.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "err", text: "Lỗi kết nối tới máy chủ." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="gold">MARKET TICKER</Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold text-ink-primary sm:text-3xl">
            Bảng giá Thị trường (Realtime)
          </h1>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Chọn các mã Vàng, BTC, Dầu, chỉ số, Forex… hiển thị trên trang chủ.
            Giá được TradingView cập nhật trực tiếp.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/#market-prices"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-light hover:underline"
          >
            Xem trên trang chủ <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-xs sm:text-sm",
            feedback.type === "ok"
              ? "border-success/40 bg-success-muted text-success"
              : "border-danger/40 bg-danger-muted text-danger"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* 1. Cài đặt chung */}
      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <h2 className="font-heading text-lg font-bold text-ink-primary">
            1. Cài đặt hiển thị
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-gold-light">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => update({ enabled: e.target.checked })}
            />
            Hiển thị trên trang chủ
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-secondary">
              Tiêu đề (để trống nếu không muốn hiện)
            </span>
            <input
              className={inputClass}
              value={settings.title}
              maxLength={120}
              onChange={(e) => update({ title: e.target.value })}
            />
          </label>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-secondary">
              Kiểu hiển thị
            </span>
            <div className="flex gap-2">
              {(
                [
                  ["cards", "Ô giá cố định"],
                  ["tape", "Dải giá chạy ngang"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update({ displayMode: mode })}
                  className={cn(
                    "h-10 flex-1 rounded-input border px-3 text-xs font-semibold transition-colors",
                    settings.displayMode === mode
                      ? "border-gold/60 bg-gold/15 text-gold-light"
                      : "border-line-strong text-ink-secondary hover:text-ink-primary"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Mã đang hiển thị */}
      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <h2 className="font-heading text-lg font-bold text-ink-primary">
            2. Mã đang hiển thị ({settings.symbols.length}/{MAX_SYMBOLS})
          </h2>
          <span className="text-xs text-ink-muted">
            Dùng mũi tên để đổi thứ tự. Có thể sửa tên hiển thị. Kiểu ô giá
            hiện 4 ô mỗi hàng trên máy tính, nên chọn 4, 8 hoặc 12 mã cho đẹp.
          </span>
        </div>
        {settings.symbols.length === 0 ? (
          <p className="text-sm text-ink-secondary">
            Chưa có mã nào. Chọn ở mục 3 bên dưới.
          </p>
        ) : (
          <ul className="space-y-2">
            {settings.symbols.map((s, i) => (
              <li
                key={s.symbol}
                className="flex flex-wrap items-center gap-2 rounded-input border border-line bg-background-secondary/60 p-2"
              >
                <span className="w-6 text-center text-xs font-bold text-ink-muted">
                  {i + 1}
                </span>
                <code className="min-w-[150px] text-xs font-bold text-gold-light">
                  {s.symbol}
                </code>
                <input
                  className={cn(inputClass, "h-9 max-w-xs flex-1")}
                  value={s.label}
                  maxLength={60}
                  onChange={(e) => renameSymbol(i, e.target.value)}
                  aria-label={`Tên hiển thị của ${s.symbol}`}
                />
                <div className="ml-auto flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => moveSymbol(i, -1)}
                    disabled={i === 0}
                    aria-label="Lên"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => moveSymbol(i, 1)}
                    disabled={i === settings.symbols.length - 1}
                    aria-label="Xuống"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSymbol(i)}
                    aria-label="Xóa"
                    className="hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* 3. Thêm mã */}
      <Card className="space-y-5 p-6">
        <h2 className="border-b border-line pb-3 font-heading text-lg font-bold text-ink-primary">
          3. Thêm mã
        </h2>
        {groups.map((group) => (
          <div key={group} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              {group}
            </p>
            <div className="flex flex-wrap gap-2">
              {MARKET_SYMBOL_PRESETS.filter((p) => p.group === group).map((p) => {
                const isOn = selected.has(p.symbol);
                return (
                  <button
                    key={p.symbol}
                    type="button"
                    disabled={isOn}
                    onClick={() => addSymbol(p.symbol, p.label)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      isOn
                        ? "cursor-default border-success/40 bg-success-muted text-success"
                        : "border-line-strong text-ink-secondary hover:border-gold/50 hover:text-gold-light"
                    )}
                    title={p.symbol}
                  >
                    {isOn ? "✓" : <Plus className="h-3 w-3" />}
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            Mã khác (tự nhập)
          </p>
          <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
            <input
              className={inputClass}
              placeholder="Mã TradingView, ví dụ BINANCE:XRPUSDT"
              value={customSymbol}
              onChange={(e) => setCustomSymbol(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
            <input
              className={inputClass}
              placeholder="Tên hiển thị, ví dụ XRP"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={handleAddCustom}>
              <Plus className="h-4 w-4" /> Thêm
            </Button>
          </div>
          {customError && <p className="text-xs text-danger">{customError}</p>}
          <p className="text-[11px] text-ink-muted">
            Tìm mã trên{" "}
            <a
              href="https://www.tradingview.com/symbols/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gold-light"
            >
              tradingview.com
            </a>{" "}
            rồi nhập theo dạng SÀN:MÃ. Một số mã (ví dụ hợp đồng tương lai CME)
            TradingView không cho hiển thị trên widget miễn phí; hãy xem phần
            xem trước bên dưới để kiểm tra.
          </p>
        </div>
      </Card>

      {/* 4. Xem trước */}
      <Card className="space-y-3 p-6">
        <h2 className="border-b border-line pb-3 font-heading text-lg font-bold text-ink-primary">
          4. Xem trước (chưa lưu)
        </h2>
        {settings.symbols.length > 0 ? (
          <TradingViewTicker
            symbols={settings.symbols}
            displayMode={settings.displayMode}
          />
        ) : (
          <p className="text-sm text-ink-secondary">Chưa có mã để xem trước.</p>
        )}
      </Card>
    </form>
  );
}
