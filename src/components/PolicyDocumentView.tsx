import { ArrowLeft, Printer } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import type { AppRoute } from '../utils/orderLogic';

interface PolicyDocumentViewProps {
  route: Exclude<AppRoute, 'home'>;
  onNavigate: (hash: string) => void;
}

const POLICY_TABS: Array<{ id: Exclude<AppRoute, 'home'>; label: string; hash: string }> = [
  { id: 'about', label: 'About & Pricing', hash: '#about' },
  { id: 'terms', label: 'Terms & Conditions', hash: '#terms' },
  { id: 'privacy', label: 'Privacy Policy', hash: '#privacy' },
  { id: 'refund-policy', label: 'Refund & Cancellation', hash: '#refund-policy' },
];

export function PolicyDocumentView({ route, onNavigate }: PolicyDocumentViewProps) {
  return (
    <main
      data-testid={`policy-page-${route}`}
      className="py-12 lg:py-16 px-4 sm:px-6 min-h-[72vh]"
    >
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={() => onNavigate('#home')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1A1716]/12 bg-white px-4 py-2 text-xs font-semibold text-[#1A1716] transition-colors hover:bg-[#F2EFE9]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#1A1716]/12 bg-white px-4 py-2 text-xs font-semibold text-[#5C5552] transition-colors hover:text-[#1A1716] print:hidden"
          >
            <Printer className="h-4 w-4" />
            <span>Print Document</span>
          </button>
        </div>

        {/* Policy Navigation Tabs */}
        <div
          role="navigation"
          aria-label="Legal and compliance pages"
          className="mb-8 flex flex-wrap gap-2 rounded-2xl bg-white p-1.5 qb-hairline print:hidden"
        >
          {POLICY_TABS.map((tab) => {
            const active = tab.id === route;
            return (
              <a
                key={tab.id}
                href={tab.hash}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tab.hash);
                }}
                className={`whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#D92B24] text-white'
                    : 'text-[#5C5552] hover:bg-[#F2EFE9] hover:text-[#1A1716]'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>

        <article className="rounded-3xl bg-white p-7 sm:p-11 qb-hairline qb-shadow-card space-y-6 text-[#1A1716]">
          <header className="pb-6 border-b border-[#1A1716]/10">
            <p className="text-xs font-mono-num font-semibold uppercase tracking-[0.16em] text-[#D92B24]">
              Effective Date: {SITE_CONFIG.effectiveDate}
            </p>

            {route === 'about' && (
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                About QuickBite &amp; Transparent Pricing
              </h1>
            )}
            {route === 'terms' && (
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                Terms &amp; Conditions
              </h1>
            )}
            {route === 'privacy' && (
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                Privacy Policy
              </h1>
            )}
            {route === 'refund-policy' && (
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                Refund &amp; Cancellation Policy
              </h1>
            )}

            <p className="mt-2 text-sm text-[#5C5552]">
              {SITE_CONFIG.platformName} · Operated by {SITE_CONFIG.founderOperator} ·{' '}
              {SITE_CONFIG.pilotCanteenName}, Ashta, Sangli, Maharashtra
            </p>
          </header>

          {route === 'about' && (
            <div className="space-y-5 text-sm sm:text-base text-[#5C5552] leading-relaxed">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  1. Platform Overview
                </h2>
                <p>
                  <strong className="text-[#1A1716]">{SITE_CONFIG.platformName}</strong> is a digital campus canteen pre-ordering and instant UPI pickup-token software platform operated by{' '}
                  <strong className="text-[#1A1716]">{SITE_CONFIG.founderOperator}</strong>. The platform connects students, faculty, and staff at Annasaheb Dange College of Engineering and Technology (ADCET), Ashta with authorized on-campus food counters—starting with our live pilot at{' '}
                  <strong className="text-[#1A1716]">{SITE_CONFIG.pilotCanteenName}</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  2. Transparent INR Pricing Policy
                </h2>
                <p>
                  All dish prices displayed on {SITE_CONFIG.platformName} are denominated strictly in{' '}
                  <strong className="text-[#1A1716]">Indian Rupees (INR, ₹12 to ₹65)</strong> and are inclusive of all applicable taxes. Students and faculty pay the exact counter menu rate with{' '}
                  <strong className="text-[#1A1716]">no hidden platform surcharges</strong>, packaging markups, or convenience fees.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  3. Verified Campus Details
                </h2>
                <p>
                  Campus Address: {SITE_CONFIG.campusAddress}
                  <br />
                  Operating Hours: {SITE_CONFIG.operatingHours}
                  <br />
                  Support Contact: {SITE_CONFIG.supportEmail} | {SITE_CONFIG.supportPhone}
                </p>
              </section>
            </div>
          )}

          {route === 'terms' && (
            <div className="space-y-5 text-sm sm:text-base text-[#5C5552] leading-relaxed">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  1. Acceptance &amp; User Account Authenticity
                </h2>
                <p>
                  By placing an order through {SITE_CONFIG.platformName}, you confirm that you are an authorized student, faculty member, or visitor at ADCET, Ashta, and that all contact details (name, email address, and mobile number) provided during checkout are accurate and belong to you.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  2. Campus Order Placement &amp; Token Redemption
                </h2>
                <p>
                  Orders are accepted exclusively during active canteen operating hours ({SITE_CONFIG.operatingHours}). Upon successful UPI payment via Razorpay, a unique digital Pickup Token (e.g., #QB-104) is generated. You must present this verified token at the {SITE_CONFIG.pilotCanteenName} counter to collect your freshly prepared food.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  3. Prohibition of Fraudulent Chargebacks &amp; Misuse
                </h2>
                <p>
                  Attempting to claim fulfilled orders as unpaid, tampering with token identifiers, or initiating baseless payment disputes/chargebacks after food pickup is strictly prohibited and may result in suspension of campus ordering access and reporting to campus administration.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  4. Governing Law &amp; Jurisdiction
                </h2>
                <p>
                  These Terms &amp; Conditions are governed by the laws of India. Any disputes arising from platform use or transactions shall be subject to the exclusive jurisdiction of the competent courts in{' '}
                  <strong className="text-[#1A1716]">{SITE_CONFIG.jurisdiction}</strong>.
                </p>
              </section>
            </div>
          )}

          {route === 'privacy' && (
            <div className="space-y-5 text-sm sm:text-base text-[#5C5552] leading-relaxed">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  1. Information We Collect
                </h2>
                <p>
                  When you use {SITE_CONFIG.platformName}, we collect only essential information required to fulfill your canteen order: your name, college email address or mobile number, selected food items, and UPI payment transaction references provided through Razorpay.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  2. How We Use Your Data
                </h2>
                <p>
                  Your data is used strictly for order preparation coordination with {SITE_CONFIG.pilotCanteenName}, real-time pickup token notifications, payment verification via Razorpay, and automated refund processing when applicable.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  3. Data Protection &amp; Zero Third-Party Selling
                </h2>
                <p>
                  All personal and order records are encrypted in transit (HTTPS/TLS) and at rest. {SITE_CONFIG.platformName} and its operator ({SITE_CONFIG.founderOperator}) never sell, rent, or trade student or faculty personal information to third-party advertisers or data brokers.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  4. Privacy Requests
                </h2>
                <p>
                  For account data access or deletion requests, email{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.supportEmail}`}
                    className="font-mono-num text-[#D92B24] underline"
                  >
                    {SITE_CONFIG.supportEmail}
                  </a>{' '}
                  or call {SITE_CONFIG.supportPhone}.
                </p>
              </section>
            </div>
          )}

          {route === 'refund-policy' && (
            <div className="space-y-5 text-sm sm:text-base text-[#5C5552] leading-relaxed">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  1. Fresh-Prepared Order Cancellation Policy
                </h2>
                <p>
                  Because canteen dishes and beverages at {SITE_CONFIG.pilotCanteenName} are prepared fresh to order,{' '}
                  <strong className="text-[#1A1716]">
                    cancellations are not permitted once the canteen kitchen accepts and begins preparing your order
                  </strong>
                  . Please review your tray items and pickup availability before completing UPI payment.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  2. 100% Automatic Refund Guarantee
                </h2>
                <p>
                  You are entitled to a <strong className="text-[#1A1716]">100% full refund</strong> under any of the following conditions:
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    A paid order is declined by the canteen counter due to sudden item unavailability or unexpected counter closure.
                  </li>
                  <li>
                    A technical UPI deduction occurs where funds leave your bank/UPI app, but the order fails to confirm or generate a Pickup Token.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#1A1716]">
                  3. Refund Timeline &amp; Support
                </h2>
                <p>
                  Eligible refunds are automatically initiated back to your original UPI or bank payment method within{' '}
                  <strong className="text-[#1A1716]">5–7 working days</strong>. For assistance with a pending transaction ID, contact{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.supportEmail}`}
                    className="font-mono-num text-[#D92B24] underline"
                  >
                    {SITE_CONFIG.supportEmail}
                  </a>{' '}
                  or {SITE_CONFIG.supportPhone}.
                </p>
              </section>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}
