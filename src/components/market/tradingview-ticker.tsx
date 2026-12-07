"use client";

import * as React from "react";
import type { MarketTickerSettings, MarketTickerSymbol } from "@/types";

const TV_EMBED_BASE = "https://s3.tradingview.com/external-embedding";

/**
 * Nhúng một widget miễn phí của TradingView vào `container`.
 * Giá do TradingView đẩy trực tiếp tới trình duyệt (realtime / gần realtime
 * tùy sàn), website không phải gọi API.
 */
function mountTradingViewWidget(
  container: HTMLElement,
  widget: "single-quote" | "ticker-tape",
  config: Record<string, unknown>
) {
  container.innerHTML = "";
  const target = document.createElement("div");
  target.className = "tradingview-widget-container__widget";
  container.appendChild(target);

  const script = document.createElement("script");
  script.src = `${TV_EMBED_BASE}/embed-widget-${widget}.js`;
  script.async = true;
  script.type = "text/javascript";
  script.innerHTML = JSON.stringify({
    colorTheme: "dark",
    isTransparent: true,
    locale: "vi_VN",
    ...config,
  });
  container.appendChild(script);
}

function useTradingViewWidget(
  widget: "single-quote" | "ticker-tape",
  config: Record<string, unknown>
) {
  const ref = React.useRef<HTMLDivElement>(null);
  // Chuỗi ổn định để chỉ nhúng lại khi cấu hình thực sự thay đổi.
  const configKey = JSON.stringify(config);

  React.useEffect(() => {
    const container = ref.current;
    if (!container) return;
    mountTradingViewWidget(container, widget, JSON.parse(configKey));
    return () => {
      container.innerHTML = "";
    };
  }, [widget, configKey]);

  return ref;
}

// Trang dùng color-scheme: dark; nếu iframe (light) khác scheme với trang,
// Chrome tô nền trắng cho iframe. Đặt "light" để widget giữ nền trong suốt.
const IFRAME_SCHEME_FIX: React.CSSProperties = { colorScheme: "light" };

function QuoteCard({ item }: { item: MarketTickerSymbol }) {
  const ref = useTradingViewWidget("single-quote", {
    symbol: item.symbol,
    width: "100%",
  });

  return (
    <div className="group w-full overflow-hidden rounded-card border border-line bg-card bg-card-radial shadow-card transition-all duration-300 hover:border-gold/50 hover:shadow-card-hover sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] xl:w-[calc(25%-0.5625rem)]">
      <div className="flex items-center justify-between border-b border-line/70 px-4 pb-1.5 pt-2.5">
        <span className="truncate text-xs font-bold uppercase tracking-wider text-gold-light">
          {item.label}
        </span>
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
        </span>
      </div>
      <div
        ref={ref}
        className="tradingview-widget-container min-h-[70px] px-1"
        style={IFRAME_SCHEME_FIX}
      />
    </div>
  );
}

function TickerTape({ symbols }: { symbols: MarketTickerSymbol[] }) {
  const ref = useTradingViewWidget("ticker-tape", {
    symbols: symbols.map((s) => ({ proName: s.symbol, title: s.label })),
    showSymbolLogo: true,
    displayMode: "regular",
  });

  return (
    <div className="overflow-hidden rounded-card border border-line bg-card bg-card-radial px-2 py-1 shadow-card">
      <div
        ref={ref}
        className="tradingview-widget-container min-h-[46px]"
        style={IFRAME_SCHEME_FIX}
      />
    </div>
  );
}

interface TradingViewTickerProps {
  symbols: MarketTickerSettings["symbols"];
  displayMode: MarketTickerSettings["displayMode"];
}

export function TradingViewTicker({
  symbols,
  displayMode,
}: TradingViewTickerProps) {
  if (symbols.length === 0) return null;

  return (
    <div>
      {displayMode === "tape" ? (
        <TickerTape symbols={symbols} />
      ) : (
        <div className="flex flex-wrap justify-center gap-3">
          {symbols.map((item) => (
            <QuoteCard key={item.symbol} item={item} />
          ))}
        </div>
      )}
      <p className="mt-2 text-right text-[11px] text-ink-muted">
        Dữ liệu giá bởi{" "}
        <a
          href="https://www.tradingview.com/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-ink-secondary underline hover:text-gold-light"
        >
          TradingView
        </a>
      </p>
    </div>
  );
}
