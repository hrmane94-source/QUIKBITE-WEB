const TICKER_ITEMS = [
  'CUTTING MASALA CHAI ₹12',
  'MUMBAI VADA PAV ₹15',
  'KANDA POHA ₹20',
  'STEAMED IDLI SAMBAR ₹30',
  'MASALA DOSA ₹50',
  'INSTANT UPI CHECKOUT',
  'ZERO COUNTER CROWD',
];

export function CampusTickerStrip() {
  return (
    <div
      data-testid="campus-ticker-strip"
      aria-label="Live canteen highlights"
      className="relative overflow-hidden bg-[#0E0B0A] py-4 select-none"
    >
      {/* Subtle angled charcoal backing strip */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 -rotate-[0.65deg] bg-[#1C1715] border-y border-white/10"
      />

      {/* Primary Flame-Red angled marquee ribbon */}
      <div className="qb-marquee-wrapper relative z-10 rotate-[0.45deg] bg-[#D92B24] py-2.5 border-y border-white/20 shadow-[0_10px_28px_-8px_rgba(217,43,36,0.5)]">
        <div className="qb-marquee-track font-mono-num text-xs sm:text-[13px] font-bold tracking-[0.12em] text-white">
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="flex items-center shrink-0">
              {TICKER_ITEMS.map((entry) => (
                <span
                  key={`${dupIndex}-${entry}`}
                  className="inline-flex items-center whitespace-nowrap"
                >
                  <span className="px-4 sm:px-6">{entry}</span>
                  <span aria-hidden="true" className="text-[#FDE68A]">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
