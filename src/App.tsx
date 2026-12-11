import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { OpeningCurtain } from './components/OpeningCurtain';
import { Navbar } from './components/Navbar';
import { Hero3DScene } from './components/Hero3DScene';
import { CampusTickerStrip } from './components/CampusTickerStrip';
import { LiveSimulatorSection } from './components/LiveSimulatorSection';
import { MenuShowcaseSection } from './components/MenuShowcaseSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FaqContactSection } from './components/FaqContactSection';
import { PolicyDocumentView } from './components/PolicyDocumentView';
import { Footer } from './components/Footer';
import { parseRouteFromHash, updateTrayQuantity, type AppRoute } from './utils/orderLogic';

const INTRO_SESSION_KEY = 'quickbite_intro_seen_v5';

const DEFAULT_SIMULATOR_TRAY: Record<string, number> = {
  'mumbai-vada-pav': 1,
  'cutting-masala-chai': 1,
};

const HERO_HEADLINE_LINES = [
  'Skip the Canteen Queue.',
  'Order Ahead, Pick Up Hot.',
];

function shouldSkipInitialIntro(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
}

export default function App() {
  const [introRunKey, setIntroRunKey] = useState(0);
  const [introActive, setIntroActive] = useState<boolean>(() => !shouldSkipInitialIntro());
  const [introIsReplay, setIntroIsReplay] = useState<boolean>(false);
  const [heroRevealed, setHeroRevealed] = useState<boolean>(() => shouldSkipInitialIntro());

  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return 'home';
    return parseRouteFromHash(window.location.hash).route;
  });

  const [trayQuantities, setTrayQuantities] = useState<Record<string, number>>(
    DEFAULT_SIMULATOR_TRAY,
  );

  const handleRevealHero = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    setHeroRevealed(true);
    setIntroActive(false);
  }, []);

  const handleSkipIntro = useCallback(() => {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    setHeroRevealed(true);
    setIntroActive(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (route !== 'home') {
      window.location.hash = '#home';
      setRoute('home');
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setHeroRevealed(false);
    setIntroIsReplay(true);
    setIntroActive(true);
    setIntroRunKey((prev) => prev + 1);
  }, [route]);

  const navigateToHash = useCallback((hash: string) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    const parsed = parseRouteFromHash(hash);
    setRoute(parsed.route);

    if (parsed.route !== 'home' || parsed.sectionAnchor === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (parsed.sectionAnchor) {
      window.setTimeout(() => {
        const el = document.getElementById(parsed.sectionAnchor!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseRouteFromHash(window.location.hash);
      setRoute(parsed.route);
      if (parsed.route !== 'home') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else if (parsed.sectionAnchor && parsed.sectionAnchor !== 'top') {
        const el = document.getElementById(parsed.sectionAnchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleUpdateTray = useCallback((itemId: string, delta: number) => {
    setTrayQuantities((prev) => updateTrayQuantity(prev, itemId, delta));
  }, []);

  const handleResetTray = useCallback(() => {
    setTrayQuantities(DEFAULT_SIMULATOR_TRAY);
  }, []);

  return (
    <div
      data-testid="quickbite-app"
      data-intro-active={introActive ? 'true' : 'false'}
      data-curtain-complete={heroRevealed ? 'true' : 'false'}
      data-route={route}
      className="min-h-screen bg-[#FAF9F4] text-[#1A1716]"
    >
      <OpeningCurtain
        active={introActive}
        isReplay={introIsReplay}
        runKey={introRunKey}
        onRevealHero={handleRevealHero}
        onComplete={handleIntroComplete}
        onSkip={handleSkipIntro}
      />

      {/* Chiaroscuro Deep Espresso-Obsidian Hero & Live 3D Stage */}
      <div className="relative overflow-hidden bg-[#0E0B0A] text-[#FAF9F4]">
        {/* Architectural dot-matrix grid + Flame-Red/Saffron radial light blooms */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 qb-dot-matrix opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(217,43,36,0.22) 0%, rgba(245,158,11,0.12) 45%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-12 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245,158,11,0.14) 0%, rgba(217,43,36,0.14) 48%, transparent 74%)',
          }}
        />

        <Navbar
          currentRoute={route}
          onNavigate={navigateToHash}
          onReplayIntro={handleReplayIntro}
        />

        {route === 'home' && (
          <section
            id="top"
            className="relative z-10 pt-8 pb-14 lg:pt-10 lg:pb-18 px-4 sm:px-6"
          >
            <div className="mx-auto max-w-[1200px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
              {/* Left Column: Staggered 65ms Kinetic Editorial Typography */}
              <div className="lg:col-span-6 space-y-6">
                <p
                  className="inline-flex items-center gap-2 rounded-full qb-glass-panel px-4 py-1.5 text-[11px] font-mono-num font-bold uppercase tracking-[0.14em] text-[#FDE68A] will-change-transform"
                  style={{
                    transitionProperty: 'transform, opacity, filter',
                    transitionDuration: '380ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transitionDelay: '0ms',
                    opacity: heroRevealed ? 1 : 0,
                    transform: heroRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
                    filter: heroRevealed ? 'blur(0px)' : 'blur(4px)',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[#16A34A]"
                    aria-hidden="true"
                  />
                  LIVE CAMPUS PILOT • ADCET CHOUGULE&apos;S CAFE
                </p>

                <h1 className="font-display text-4xl sm:text-5xl xl:text-[48px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[#FAF9F4] text-balance">
                  {HERO_HEADLINE_LINES.map((line, lineIdx) => (
                    <span key={line} className="block overflow-hidden">
                      <span
                        className="block will-change-transform"
                        style={{
                          transitionProperty: 'transform, opacity, filter',
                          transitionDuration: '400ms',
                          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                          transitionDelay: `${(lineIdx + 1) * 65}ms`,
                          opacity: heroRevealed ? 1 : 0,
                          transform: heroRevealed
                            ? 'translate3d(0, 0, 0)'
                            : 'translate3d(0, 24px, 0)',
                          filter: heroRevealed ? 'blur(0px)' : 'blur(4px)',
                        }}
                      >
                        {line}
                      </span>
                    </span>
                  ))}
                </h1>

                <p
                  className="text-base sm:text-lg leading-relaxed text-white/75 max-w-xl will-change-transform"
                  style={{
                    transitionProperty: 'transform, opacity, filter',
                    transitionDuration: '400ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transitionDelay: '195ms',
                    opacity: heroRevealed ? 1 : 0,
                    transform: heroRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
                    filter: heroRevealed ? 'blur(0px)' : 'blur(4px)',
                  }}
                >
                  Pre-order fresh snacks, breakfast, and cutting chai from your campus canteen, pay instantly via UPI, and collect your meal with a live digital Pickup Token.
                </p>

                <div
                  className="flex flex-wrap items-center gap-3.5 pt-1 will-change-transform"
                  style={{
                    transitionProperty: 'transform, opacity, filter',
                    transitionDuration: '400ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transitionDelay: '260ms',
                    opacity: heroRevealed ? 1 : 0,
                    transform: heroRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
                    filter: heroRevealed ? 'blur(0px)' : 'blur(4px)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => navigateToHash('#menu')}
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#D92B24] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-8px_rgba(217,43,36,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A61E1E] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
                  >
                    <span>Explore Campus Menu</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToHash('#simulator')}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl qb-glass-panel px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
                  >
                    <Play className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Try Interactive App</span>
                  </button>
                </div>

                {/* JetBrains Mono Stat Strip */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-white/70">
                  <span className="font-mono-num font-semibold text-[#FAF9F4]">
                    ₹12 Starting Price
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-white/25">
                    •
                  </span>
                  <span className="font-mono-num font-semibold text-[#FAF9F4]">
                    ~5 Min Avg Prep
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-white/25">
                    •
                  </span>
                  <span className="font-mono-num font-semibold text-[#4ADE80]">
                    Razorpay UPI Verified
                  </span>
                </div>
              </div>

              {/* Right Column: Interactive 3D Hero Ecosystem */}
              <div className="lg:col-span-6">
                <Hero3DScene curtainDone={heroRevealed} />
              </div>
            </div>
          </section>
        )}
      </div>

      {route !== 'home' ? (
        <PolicyDocumentView route={route} onNavigate={navigateToHash} />
      ) : (
        <main>
          <CampusTickerStrip />

          <LiveSimulatorSection
            quantities={trayQuantities}
            onUpdateQuantity={handleUpdateTray}
            onResetTray={handleResetTray}
          />

          <MenuShowcaseSection
            quantities={trayQuantities}
            onAddToSimulator={(id) => handleUpdateTray(id, 1)}
            onJumpToSimulator={() => navigateToHash('#simulator')}
          />

          <HowItWorksSection />

          <FaqContactSection />
        </main>
      )}

      <Footer onNavigate={navigateToHash} />
    </div>
  );
}
