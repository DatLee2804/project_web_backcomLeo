import type { MarketTickerSettings, MarketTickerSymbol } from "@/types";

/**
 * Danh sách mã gợi ý cho trang Admin. `symbol` là mã đầy đủ theo định dạng
 * TradingView "SÀN:MÃ" (ví dụ OANDA:XAUUSD). Admin vẫn có thể tự nhập mã khác.
 */
export const MARKET_SYMBOL_PRESETS: (MarketTickerSymbol & { group: string })[] = [
  { group: "Kim loại", symbol: "OANDA:XAUUSD", label: "Vàng (XAU/USD)" },
  { group: "Kim loại", symbol: "OANDA:XAGUSD", label: "Bạc (XAG/USD)" },
  { group: "Crypto", symbol: "BITSTAMP:BTCUSD", label: "Bitcoin" },
  { group: "Crypto", symbol: "BITSTAMP:ETHUSD", label: "Ethereum" },
  { group: "Crypto", symbol: "BINANCE:SOLUSDT", label: "Solana" },
  { group: "Năng lượng", symbol: "TVC:USOIL", label: "Dầu WTI" },
  { group: "Năng lượng", symbol: "TVC:UKOIL", label: "Dầu Brent" },
  { group: "Chỉ số", symbol: "OANDA:NAS100USD", label: "NAS100" },
  { group: "Chỉ số", symbol: "OANDA:US30USD", label: "US30 (Dow Jones)" },
  { group: "Chỉ số", symbol: "OANDA:SPX500USD", label: "S&P 500" },
  { group: "Chỉ số", symbol: "OANDA:DE30EUR", label: "DAX 40" },
  { group: "Chỉ số", symbol: "TVC:DXY", label: "Dollar Index (DXY)" },
  { group: "Forex", symbol: "FX:EURUSD", label: "EUR/USD" },
  { group: "Forex", symbol: "FX:GBPUSD", label: "GBP/USD" },
  { group: "Forex", symbol: "FX:USDJPY", label: "USD/JPY" },
  { group: "Forex", symbol: "FX:AUDUSD", label: "AUD/USD" },
  { group: "Forex", symbol: "FX:USDCAD", label: "USD/CAD" },
];

export const defaultMarketTickerSettings: MarketTickerSettings = {
  enabled: true,
  title: "GIÁ THỊ TRƯỜNG TRỰC TIẾP",
  displayMode: "cards",
  // 8 mã = 2 hàng đầy đủ (4 ô/hàng) trên màn hình máy tính.
  symbols: [
    { symbol: "OANDA:XAUUSD", label: "Vàng (XAU/USD)" },
    { symbol: "OANDA:XAGUSD", label: "Bạc (XAG/USD)" },
    { symbol: "BITSTAMP:BTCUSD", label: "Bitcoin" },
    { symbol: "BITSTAMP:ETHUSD", label: "Ethereum" },
    { symbol: "TVC:USOIL", label: "Dầu WTI" },
    { symbol: "OANDA:NAS100USD", label: "NAS100" },
    { symbol: "OANDA:US30USD", label: "US30 (Dow Jones)" },
    { symbol: "FX:EURUSD", label: "EUR/USD" },
  ],
};

/** Mã TradingView hợp lệ: "SÀN:MÃ", chỉ chữ, số và một số ký tự . _ ! - */
export const TRADINGVIEW_SYMBOL_PATTERN = /^[A-Z0-9_.-]{1,30}:[A-Z0-9_.!/-]{1,40}$/;
