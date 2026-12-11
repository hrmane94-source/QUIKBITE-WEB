import { useState, type MouseEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { MENU_ITEMS, SITE_CONFIG, type MenuItem } from '../config/siteConfig';
import { calculateTrayTotals } from '../utils/orderLogic';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

interface LiveSimulatorSectionProps {
  quantities: Record<string, number>;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onResetTray: () => void;
}

const KITCHEN_STEPS = [
  { id: 0, label: 'Order Placed', detail: 'Sent to kitchen' },
  { id: 1, label: 'UPI Paid', detail: 'Razorpay verified' },
  { id: 2, label: 'Preparing in Kitchen', detail: 'Cooked fresh hot' },
  { id: 3, label: 'Ready at Counter', detail: 'Collect express' },
] as const;

export function LiveSimulatorSection({
  quantities,
  onUpdateQuantity,
  onResetTray,
}: LiveSimulatorSectionProps) {
  const [simState, setSimState] = useState<'building' | 'verifying' | 'issued'>('building');
  const [kitchenStage, setKitchenStage] = useState<number>(3);
  const [phoneTilt, setPhoneTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [tokenCode] = useState('#QB-108');
  const { ref: revealRef, visible } = useRevealOnScroll<HTMLDivElement>();

  const summary = calculateTrayTotals(quantities, MENU_ITEMS);

  // Show the 5 featured items plus any extra dishes added from the Bento Menu below
  const simulatorItems: MenuItem[] = MENU_ITEMS.filter(
    (item) => item.isSimulatorFeatured || (quantities[item.id] ?? 0) > 0,
  );

  const handleSimulateCheckout = () => {
    if (summary.itemCount === 0 || simState === 'verifying') return;
    setSimState('verifying');
    window.setTimeout(() => {
      setSimState('issued');
      setKitchenStage(2);
      window.setTimeout(() => {
        setKitchenStage(3);
      }, 900);
    }, 1200);
  };

  const handleReset = () => {
    setSimState('building');
    setKitchenStage(0);
    onResetTray();
  };

  const handlePhoneMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setPhoneTilt({
      rx: -ny * 7,
      ry: nx * 9,
    });
  };

  const handlePhoneMouseLeave = () => {
    setPhoneTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="simulator"
      data-testid="live-simulator-section"
      className="scroll-mt-24 bg-[#FAF9F4] py-16 lg:py-24 px-4 sm:px-6 text-[#1A1716]"
    >
      <div
        ref={revealRef}
        className={`mx-auto max-w-[1200px] qb-reveal ${visible ? 'qb-reveal-visible' : ''}`}
      >
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B24]">
            Live Mobile App &amp; Pickup Token Simulator
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[#1A1716] text-balance">
            Test Instant UPI Checkout &amp; Digital Boarding Pass
          </h2>
          <p className="mt-3 text-base text-[#5C5552] leading-relaxed">
            Build your campus tray on the left and tap Pay via UPI inside the QuickBite Student App to watch Razorpay verify your payment and issue token #QB-108 live.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Side: Interactive Campus Tray */}
          <div className="lg:col-span-6 rounded-3xl bg-white p-6 sm:p-8 qb-hairline qb-shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1A1716]/8">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1716]">
                    Your Canteen Tray
                  </h3>
                  <p className="text-xs text-[#5C5552] mt-0.5">
                    {SITE_CONFIG.pilotCanteenName} · Prices inclusive of taxes
                  </p>
                </div>
                <span className="font-mono-num text-xs font-semibold text-[#16A34A]">
                  {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="mt-3 divide-y divide-[#1A1716]/7">
                {simulatorItems.map((item) => {
                  const qty = quantities[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-[#16A34A]"
                            aria-label="Vegetarian"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                          </span>
                          <p className="font-medium text-sm sm:text-base text-[#1A1716] truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="mt-0.5 font-mono-num text-xs text-[#5C5552]">
                          ₹{item.priceInr} · ~{item.prepMins} mins
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label={`Remove one ${item.name}`}
                          disabled={qty === 0 || simState === 'verifying'}
                          onClick={() => {
                            if (simState === 'issued') setSimState('building');
                            onUpdateQuantity(item.id, -1);
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#1A1716]/12 bg-[#FAF9F4] text-[#1A1716] transition-all hover:bg-[#F2EFE9] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          data-testid={`sim-qty-${item.id}`}
                          className="w-6 text-center font-mono-num text-sm font-bold text-[#1A1716]"
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${item.name}`}
                          disabled={simState === 'verifying'}
                          onClick={() => {
                            if (simState === 'issued') setSimState('building');
                            onUpdateQuantity(item.id, 1);
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D92B24]/25 bg-[#FFE8E6] text-[#A61E1E] transition-all hover:bg-[#D92B24] hover:text-white active:scale-95 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#1A1716]/10">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs font-medium text-[#5C5552]">
                    Payable via UPI (INR)
                  </p>
                  <p className="text-xs text-[#5C5552] mt-0.5 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#D92B24]" />
                    <span>
                      Est. prep:{' '}
                      <strong className="font-mono-num text-[#1A1716]">
                        {summary.estimatedPrepMins > 0
                          ? `~${summary.estimatedPrepMins} mins`
                          : '—'}
                      </strong>
                    </span>
                  </p>
                </div>
                <p
                  data-testid="sim-total-inr"
                  className="font-mono-num text-3xl font-bold text-[#1A1716]"
                >
                  ₹{summary.subtotalInr}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="simulate-upi-btn"
                  disabled={summary.itemCount === 0 || simState === 'verifying'}
                  onClick={handleSimulateCheckout}
                  className="flex-1 min-w-[200px] inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#D92B24] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#A61E1E] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {simState === 'verifying' ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Verifying via Razorpay UPI...</span>
                    </>
                  ) : (
                    <span>
                      {summary.itemCount === 0
                        ? 'Select Items to Pay'
                        : `Pay ₹${summary.subtotalInr} via UPI`}
                    </span>
                  )}
                </button>

                {simState === 'issued' && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#1A1716]/15 bg-[#FAF9F4] px-4 py-3 text-xs font-semibold text-[#1A1716] transition-colors hover:bg-[#F2EFE9]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Realistic 3D-Tilting Smartphone Mockup running QuickBite Student App */}
          <div
            className="lg:col-span-6 flex items-center justify-center rounded-3xl bg-[#0E0B0A] p-6 sm:p-8 relative overflow-hidden"
            onMouseMove={handlePhoneMouseMove}
            onMouseLeave={handlePhoneMouseLeave}
          >
            {/* Subtle warm spotlight glow behind smartphone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(217, 43, 36, 0.24) 0%, rgba(245, 158, 11, 0.1) 42%, transparent 72%)',
              }}
            />

            <div className="relative z-10 w-full max-w-[390px] perspective-[1100px]">
              {/* Titanium/Obsidian Smartphone Chassis */}
              <div
                className="rounded-[40px] border-[3px] border-white/18 bg-[#1A1615] p-2.5 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.85)] transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${phoneTilt.rx}deg) rotateY(${phoneTilt.ry}deg)`,
                }}
              >
                {/* Inner Screen Viewport */}
                <div className="rounded-[30px] bg-[#100D0C] text-[#FAF9F4] overflow-hidden border border-white/8">
                  {/* Phone Status Bar + Dynamic Island */}
                  <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[11px] font-mono-num text-white/75">
                    <span>09:42</span>
                    <div className="h-4 w-20 rounded-full bg-black border border-white/10" aria-hidden="true" />
                    <span className="inline-flex items-center gap-1">
                      <Wifi className="h-3 w-3 text-[#4ADE80]" />
                      5G
                    </span>
                  </div>

                  {/* App Header */}
                  <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-[#D92B24]" />
                      <span className="font-display text-sm font-bold text-white">
                        QuickBite Student
                      </span>
                    </div>
                    <span className="font-mono-num text-[10px] font-semibold text-[#4ADE80]">
                      {simState === 'issued'
                        ? 'UPI VERIFIED'
                        : simState === 'verifying'
                          ? 'RAZORPAY...'
                          : 'LIVE COUNTER'}
                    </span>
                  </div>

                  {/* Screen Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {simState === 'building' && (
                      <div
                        data-testid="issued-pickup-token"
                        data-token-state="building"
                        className="space-y-4"
                      >
                        <div className="rounded-2xl border border-white/10 bg-white/4 p-4">
                          <p className="text-[11px] font-mono-num uppercase tracking-wider text-[#F59E0B]">
                            ORDER PREVIEW · {SITE_CONFIG.pilotCanteenName}
                          </p>
                          <div className="mt-3 space-y-2 max-h-36 overflow-y-auto pr-1">
                            {summary.selectedItems.length === 0 ? (
                              <p className="text-xs text-white/55">
                                Add dishes from your canteen tray to unlock instant UPI checkout.
                              </p>
                            ) : (
                              summary.selectedItems.map((entry) => (
                                <div
                                  key={entry.item.id}
                                  className="flex items-center justify-between text-xs"
                                >
                                  <span className="text-white/90 truncate pr-2">
                                    {entry.quantity}× {entry.item.name}
                                  </span>
                                  <span className="font-mono-num font-semibold text-white">
                                    ₹{entry.lineTotalInr}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                            <span className="text-white/60">Total (Incl. GST)</span>
                            <span className="font-mono-num text-base font-bold text-white">
                              ₹{summary.subtotalInr}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={summary.itemCount === 0}
                          onClick={handleSimulateCheckout}
                          className="w-full min-h-[44px] rounded-xl bg-[#D92B24] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A61E1E] disabled:opacity-45"
                        >
                          {summary.itemCount === 0
                            ? 'Tray Empty'
                            : `Pay ₹${summary.subtotalInr} via UPI`}
                        </button>
                      </div>
                    )}

                    {simState === 'verifying' && (
                      <div
                        data-testid="issued-pickup-token"
                        data-token-state="verifying"
                        className="flex flex-col items-center justify-center rounded-2xl border border-[#F59E0B]/30 bg-[#1B1513] py-12 px-4 text-center"
                      >
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#D92B24]/30 border-t-[#F59E0B] animate-spin">
                          <ShieldCheck className="h-6 w-6 text-[#4ADE80]" />
                        </div>
                        <p className="mt-4 font-display text-base font-bold text-white">
                          Authorizing Razorpay UPI...
                        </p>
                        <p className="mt-1 font-mono-num text-xs text-white/65">
                          ₹{summary.subtotalInr} · student@upi · Instant Token
                        </p>
                      </div>
                    )}

                    {simState === 'issued' && (
                      <div className="space-y-3.5">
                        {/* Boarding-Pass Pickup Token Card */}
                        <div
                          data-testid="issued-pickup-token"
                          data-token-state="issued"
                          className="relative rounded-2xl bg-gradient-to-br from-[#D92B24] via-[#B8201A] to-[#7F1310] p-4 sm:p-5 text-white border border-white/25 shadow-[0_18px_40px_-10px_rgba(217,43,36,0.55)]"
                        >
                          {/* Perforated boarding-pass side notches */}
                          <span
                            aria-hidden="true"
                            className="absolute -left-2.5 top-[58%] h-5 w-5 rounded-full bg-[#100D0C]"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute -right-2.5 top-[58%] h-5 w-5 rounded-full bg-[#100D0C]"
                          />

                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-white/80 whitespace-nowrap">
                                BOARDING PASS TOKEN
                              </p>
                              <p className="mt-0.5 font-mono-num text-2xl sm:text-[26px] font-bold tracking-tight whitespace-nowrap">
                                {tokenCode}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[9.5px] font-mono-num font-bold ${
                                kitchenStage === 3
                                  ? 'bg-[#16A34A] text-white'
                                  : 'bg-black/35 text-white'
                              }`}
                            >
                              {kitchenStage === 3
                                ? 'READY AT COUNTER'
                                : KITCHEN_STEPS[kitchenStage].label.toUpperCase()}
                            </span>
                          </div>

                          <div className="my-3.5 border-t border-dashed border-white/30" />

                          <div className="flex items-center justify-between text-[11px] text-white/90">
                            <span>{SITE_CONFIG.pilotCanteenName}</span>
                            <span className="font-mono-num font-bold">
                              {summary.itemCount} items · ₹{summary.subtotalInr}
                            </span>
                          </div>
                        </div>

                        {/* Interactive 4-Step Kitchen Tracker inside Phone */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                              Live Kitchen Tracker
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setKitchenStage((prev) => (prev + 1) % KITCHEN_STEPS.length)
                              }
                              className="text-[11px] font-semibold text-[#F59E0B] hover:text-white"
                            >
                              Cycle Stage
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {KITCHEN_STEPS.map((step) => {
                              const isDone = step.id <= kitchenStage;
                              const isCurrent = step.id === kitchenStage;

                              return (
                                <button
                                  key={step.id}
                                  type="button"
                                  onClick={() => setKitchenStage(step.id)}
                                  className={`rounded-xl p-2.5 border text-left transition-all cursor-pointer ${
                                    isCurrent
                                      ? 'border-[#D92B24] bg-[#D92B24]/25'
                                      : isDone
                                        ? 'border-[#16A34A]/55 bg-[#16A34A]/15'
                                        : 'border-white/10 bg-white/4 hover:border-white/25'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5">
                                    {isDone ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                                    ) : (
                                      <Check className="h-3.5 w-3.5 shrink-0 text-white/25" />
                                    )}
                                    <span className="font-mono-num text-[10px] font-bold text-white/75">
                                      0{step.id + 1}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] font-semibold text-white leading-tight">
                                    {step.label}
                                  </p>
                                  <p className="mt-0.5 text-[10px] text-white/55 leading-tight">
                                    {step.detail}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
