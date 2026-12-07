"use client";

import * as React from "react";
import type { MarketTickerSettings } from "@/types";

const SCRIPT_URLS: Record<MarketTickerSettings["displayMode"], string> = {
  // Các ô giá cố định (giá + % thay đổi trong ngày)
  cards:
    "https://s3.tradingview.com/external-embedding/embed-widget-tickers.js",
  // Dải giá chạy ngang
  tape: "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js",
};

interface TradingViewTickerProps {
  symbols: MarketTickerSettings["symbols"];
  displayMode: MarketTickerSettings["displayMode"];
}

/**
 * Nhúng widget miễn phí của TradingView. Giá do TradingView đẩy trực tiếp tới
 * trình duyệt (realtime / gần realtime tùy sàn), website không phải gọi API.
 * Giữ nguyên dòng ghi nguồn TradingView theo điều kiện dùng widget miễn phí.
 */
export function TradingViewTicker({
  symbols,
  displayMode,
}: TradingViewTickerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  // Chuỗi ổn định để chỉ nhúng lại widget khi cấu hình thực sự thay đổi.
  const configKey = JSON.stringify({ symbols, displayMode });

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const { symbols: list, displayMode: mode } = JSON.parse(configKey) as {
      symbols: MarketTickerSettings["symbols"];
      displayMode: MarketTickerSettings["displayMode"];
    };

    container.innerHTML = "";
    if (list.length === 0) return;

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    container.appendChild(widget);

    const script = document.createElement("script");
    script.src = SCRIPT_URLS[mode];
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      symbols: list.map((s) => ({ proName: s.symbol, title: s.label })),
      colorTheme: "dark",
      isTransparent: true,
      showSymbolLogo: true,
      locale: "vi_VN",
      largeChartUrl: "",
      ...(mode === "tape" ? { displayMode: "adaptive" } : {}),
    });
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [configKey]);

  return (
    <div>
      <div
        ref={containerRef}
        className="tradingview-widget-container min-h-[72px] w-full"
        // Trang dùng color-scheme: dark; nếu iframe (light) khác scheme với
        // trang, Chrome sẽ tô nền trắng cho iframe. Đặt "light" để nền trong suốt.
        style={{ colorScheme: "light" }}
      />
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
