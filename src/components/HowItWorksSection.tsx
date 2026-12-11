import { QrCode, Smartphone, Utensils } from 'lucide-react';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

export function HowItWorksSection() {
  const { ref: revealRef, visible } = useRevealOnScroll<HTMLDivElement>();

  return (
    <section
      id="how-it-works"
      data-testid="how-it-works-section"
      className="scroll-mt-24 bg-[#FAF9F4] py-16 lg:py-24 px-4 sm:px-6 text-[#1A1716]"
    >
      <div
        ref={revealRef}
        className={`mx-auto max-w-[1200px] qb-reveal ${visible ? 'qb-reveal-visible' : ''}`}
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B24]">
            How QuickBite Works
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[#1A1716] text-balance">
            Three Steps from Classroom Bell to Hot Plate
          </h2>
          <p className="mt-3 text-base text-[#5C5552] leading-relaxed">
            Engineered for tight 15-minute lecture breaks across Maharashtra engineering campuses.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 01: Wide Left Bento Card */}
          <div className="lg:col-span-5 rounded-3xl bg-white p-7 sm:p-8 qb-hairline qb-shadow-card transition-transform duration-300 hover:-translate-y-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono-num text-sm font-bold text-[#D92B24]">
                  01.
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFE8E6] text-[#D92B24]">
                  <Utensils className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.02em]">
                Browse Live Campus Menu
              </h3>
              <p className="mt-2.5 text-sm text-[#5C5552] leading-relaxed">
                Check real-time dish availability and kitchen preparation estimates right from your classroom bench before the break bell rings.
              </p>
            </div>

            <p className="mt-6 pt-4 border-t border-[#1A1716]/8 text-xs font-mono-num text-[#5C5552]">
              ADCET Chougule&apos;s Cafe · ₹12 to ₹50 INR
            </p>
          </div>

          {/* Card 02: Dark Obsidian Featured Wide Bento Card */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0E0B0A] p-7 sm:p-8 text-[#FAF9F4] border border-white/10 shadow-[0_24px_50px_-14px_rgba(14,11,10,0.45)] transition-transform duration-300 hover:-translate-y-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono-num text-sm font-bold text-[#F59E0B]">
                  02.
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D92B24] text-white">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <h3 className="mt-6 font-display text-2xl font-bold tracking-[-0.025em]">
                Pay Instantly via Razorpay UPI
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
                Complete checkout in seconds using Google Pay, PhonePe, Paytm, or BHIM UPI at exact counter menu prices—with zero hidden convenience fees or packaging markups.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-num">
              <span className="text-white/70">Zero hidden platform fees · Instant receipt</span>
              <span className="text-[#4ADE80] font-semibold">100% Auto-Refund Protected</span>
            </div>
          </div>

          {/* Card 03: Full-Width Express Token Showcase Row */}
          <div className="lg:col-span-12 rounded-3xl bg-white p-7 sm:p-8 qb-hairline qb-shadow-card transition-transform duration-300 hover:-translate-y-1 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="font-mono-num text-sm font-bold text-[#D92B24]">
                  03.
                </span>
                <span className="font-mono-num text-xs font-semibold text-[#16A34A]">
                  Express Pickup Shelf · Zero Counter Queue
                </span>
              </div>

              <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-[-0.025em]">
                Walk Up &amp; Collect with Your Verified #QB Pickup Token
              </h3>
              <p className="mt-2 text-sm text-[#5C5552] leading-relaxed">
                Track live kitchen stages on your phone (`Order Placed` → `UPI Paid` → `Preparing in Kitchen` → `Ready at Counter`), then flash your verified token pass at the counter for instant handoff.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0 rounded-2xl bg-[#FAF9F4] p-4 border border-[#1A1716]/8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D92B24] text-white">
                <QrCode className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono-num text-lg font-bold text-[#1A1716]">#QB-104</p>
                <p className="font-mono-num text-[11px] font-semibold text-[#16A34A]">
                  READY AT COUNTER
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
