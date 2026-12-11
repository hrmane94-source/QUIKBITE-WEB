import { SITE_CONFIG } from '../config/siteConfig';
import { QuickBiteLogoMark } from './Navbar';

interface FooterProps {
  onNavigate: (hash: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleNav = (hash: string) => {
    onNavigate(hash);
  };

  return (
    <footer className="border-t border-[#1A1716]/10 bg-[#FAF9F4] py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#1A1716]/8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <QuickBiteLogoMark />
              <span className="font-display text-lg font-extrabold tracking-[-0.03em] text-[#1A1716]">
                {SITE_CONFIG.platformName}
              </span>
            </div>
            <p className="text-sm text-[#5C5552] max-w-sm leading-relaxed">
              Campus canteen pre-ordering and instant UPI digital pickup-token software operated by {SITE_CONFIG.founderOperator}.
            </p>
            <p className="text-xs text-[#5C5552]">
              Pilot Counter: {SITE_CONFIG.pilotCanteenName}, Ashta, Sangli, Maharashtra 416301
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1716]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-[#5C5552]">
              <li>
                <a
                  href="#menu"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#menu');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Campus Menu
                </a>
              </li>
              <li>
                <a
                  href="#simulator"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#simulator');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Live Token Simulator
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#how-it-works');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#contact');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1716]">
              Compliance &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm text-[#5C5552]">
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#about');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  About &amp; Transparent Pricing
                </a>
              </li>
              <li>
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#terms');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#privacy');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#refund-policy"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('#refund-policy');
                  }}
                  className="hover:text-[#D92B24] transition-colors"
                >
                  Refund &amp; Cancellation Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C5552]">
          <p>
            © 2026 {SITE_CONFIG.platformName} · {SITE_CONFIG.founderOperator}. All prices in INR.
          </p>
          <p className="font-mono-num">
            {SITE_CONFIG.supportEmail} · {SITE_CONFIG.supportPhone}
          </p>
        </div>
      </div>
    </footer>
  );
}
