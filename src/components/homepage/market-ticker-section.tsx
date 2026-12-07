import { TradingViewTicker } from "@/components/market/tradingview-ticker";
import { getMarketTickerSettings } from "@/lib/cms";

/** Bảng giá thị trường realtime trên trang chủ, cấu hình tại /admin/market-ticker. */
export async function MarketTickerSection() {
  const settings = await getMarketTickerSettings();
  if (!settings.enabled || settings.symbols.length === 0) return null;

  return (
    <section
      id="market-prices"
      className="border-b border-line bg-background-secondary py-8 sm:py-10"
    >
      <div className="container">
        {settings.title && (
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="hidden h-px w-16 bg-gradient-to-r from-transparent to-line-strong sm:block" />
            <h2 className="flex items-center gap-2 text-center text-xs font-bold uppercase tracking-[0.2em] text-ink-secondary">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              {settings.title}
            </h2>
            <span className="hidden h-px w-16 bg-gradient-to-l from-transparent to-line-strong sm:block" />
          </div>
        )}
        <TradingViewTicker
          symbols={settings.symbols}
          displayMode={settings.displayMode}
        />
      </div>
    </section>
  );
}
