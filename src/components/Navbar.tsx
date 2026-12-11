import { useState } from 'react';
import { Menu, RotateCcw, X } from 'lucide-react';
import type { AppRoute } from '../utils/orderLogic';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (hash: string) => void;
  onReplayIntro: () => void;
}

export function QuickBiteLogoMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="qb-logo-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#A61E1E" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#qb-logo-grad)" />
      <path
        d="M11.5 11.5H19.5C22.8 11.5 25 13.4 25 16.4C25 19.4 22.8 21.3 19.5 21.3H14L22.5 26"
        stroke="#FAF9F4"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12.5" cy="25" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

export function Navbar({
  currentRoute,
  onNavigate,
  onReplayIntro,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Menu', href: '#menu' },
    { label: 'App Simulator', href: '#simulator' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Contact', href: '#contact' },
    { label: 'Policies', href: '#about' },
  ];

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 lg:gap-8 rounded-2xl border border-white/12 bg-[#14100F]/86 px-4 py-2.5 sm:px-5 text-[#FAF9F4] backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)]">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#home');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
        >
          <QuickBiteLogoMark />
          <span className="font-display text-lg font-extrabold tracking-[-0.035em] text-[#FAF9F4]">
            QuickBite
          </span>
        </a>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/75"
        >
          {navLinks.map((link) => {
            const isPolicyActive =
              link.href === '#about' && currentRoute !== 'home';
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className={`whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92B24] ${
                  isPolicyActive
                    ? 'font-semibold text-[#FF5A4E]'
                    : 'hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Replay Intro Button + Live Emerald Pilot Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onReplayIntro();
            }}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/14 bg-white/6 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>Replay Intro</span>
          </button>

          <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-[#16A34A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#DCFCE7]"
              aria-hidden="true"
            />
            Pilot: ADCET Campus
          </span>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-white/6 text-white transition-colors hover:bg-white/14"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mx-auto mt-2 max-w-[1200px] rounded-2xl border border-white/12 bg-[#161211] p-4 text-[#FAF9F4] shadow-2xl lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#FAF9F4] hover:bg-white/8"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DCFCE7]" aria-hidden="true" />
                Pilot: ADCET Campus
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReplayIntro();
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Replay Intro</span>
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
