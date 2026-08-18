import { tickerData } from "../data/marketData";
import { PriceChange } from "./ui";

const categoryColors: Record<string, string> = {
  crypto: "#5B8CFF",
  forex: "#F5A524",
  commodity: "#16C784",
  index: "#8B98A9",
  stock: "#A78BFA",
};

function TickerItem({ item }: { item: typeof tickerData[0] }) {
  const isUp = item.changePct >= 0;
  const priceStr = item.price >= 1000
    ? item.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : item.price >= 100
    ? item.price.toFixed(2)
    : item.price >= 1
    ? item.price.toFixed(4)
    : item.price.toFixed(5);

  return (
    <div className="flex items-center gap-2.5 px-4 border-r border-border shrink-0">
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: categoryColors[item.category] }} />
          <span className="text-[11px] font-mono font-semibold text-text-1 tracking-wide">{item.symbol}</span>
        </div>
      </div>
      <span className={`text-[12px] font-mono font-semibold ${isUp ? "text-bull" : "text-bear"}`}>{priceStr}</span>
      <PriceChange pct={item.changePct} size="xs" />
    </div>
  );
}

export default function MarketTicker() {
  // Single pass only — CSS animation handles the loop via transform
  return (
    <div className="h-9 shrink-0 bg-bg-secondary border-b border-border flex items-center overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-8 z-10" style={{ background: "linear-gradient(to right, #111823, transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-8 z-10" style={{ background: "linear-gradient(to left, #111823, transparent)" }} />
      <div className="flex ticker-scroll" aria-hidden="true">
        {tickerData.map((item) => (
          <TickerItem key={item.symbol} item={item} />
        ))}
        {/* Second copy for seamless loop — kept in DOM but not doubled in React keys */}
        {tickerData.map((item) => (
          <TickerItem key={`${item.symbol}__2`} item={item} />
        ))}
      </div>
    </div>
  );
}
