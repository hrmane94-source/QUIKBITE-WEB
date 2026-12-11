import { useEffect, useRef, useState } from 'react';

export type IntroPhase = 'fadein' | 'fill' | 'ignite' | 'split' | 'done';

interface OpeningCurtainProps {
  active: boolean;
  isReplay: boolean;
  runKey: number;
  onRevealHero: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

const TELEMETRY_MESSAGES = [
  'INITIALIZING ADCET MENU...',
  'VERIFYING UPI RAILS...',
  'PASS #QB-104 READY',
] as const;

export function OpeningCurtain({
  active,
  isReplay,
  runKey,
  onRevealHero,
  onComplete,
  onSkip,
}: OpeningCurtainProps) {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    active ? (isReplay ? 'fadein' : 'fill') : 'done',
  );

  // Direct DOM refs driven in rAF — zero React re-renders per frame
  const rootRef = useRef<HTMLDivElement | null>(null);
  const wordmarkFillRef = useRef<HTMLSpanElement | null>(null);
  const emblemBoxRef = useRef<SVGRectElement | null>(null);
  const emblemStrokeRef = useRef<SVGPathElement | null>(null);
  const emblemSparkRef = useRef<SVGCircleElement | null>(null);
  const telemetryTextRef = useRef<HTMLSpanElement | null>(null);
  const counterTextRef = useRef<HTMLSpanElement | null>(null);
  const laserFillRef = useRef<HTMLDivElement | null>(null);
  const ignitionFlareRef = useRef<HTMLDivElement | null>(null);
  const shockwaveRef = useRef<HTMLDivElement | null>(null);

  const callbacksRef = useRef({ onRevealHero, onComplete });
  callbacksRef.current = { onRevealHero, onComplete };

  useEffect(() => {
    if (!active) {
      setPhase('done');
      return;
    }

    const fadeMs = isReplay ? 160 : 0;
    const beat1End = fadeMs + 850; // Beat 1: 0.00s - 0.85s
    const beat2End = fadeMs + 1150; // Beat 2: 0.85s - 1.15s
    const beat3End = fadeMs + 1650; // Beat 3: 1.15s - 1.65s
    const heroRevealAt = fadeMs + 1290; // Final ~360ms of split reveal

    let currentPhase: IntroPhase = isReplay ? 'fadein' : 'fill';
    setPhase(currentPhase);

    let lastTelemetryIdx = -1;
    let heroRevealedFired = false;
    let rafId = 0;

    // Reset direct DOM visuals synchronously before paint
    if (rootRef.current) {
      rootRef.current.style.opacity = isReplay ? '0' : '1';
    }
    if (laserFillRef.current) {
      laserFillRef.current.style.transform = 'scale3d(0, 1, 1)';
    }
    if (counterTextRef.current) {
      counterTextRef.current.textContent = '00%';
    }
    if (telemetryTextRef.current) {
      telemetryTextRef.current.textContent = TELEMETRY_MESSAGES[0];
    }
    if (emblemBoxRef.current) {
      emblemBoxRef.current.style.strokeDashoffset = '100';
    }
    if (emblemStrokeRef.current) {
      emblemStrokeRef.current.style.strokeDashoffset = '100';
    }
    if (emblemSparkRef.current) {
      emblemSparkRef.current.style.transform = 'scale(0)';
      emblemSparkRef.current.style.opacity = '0';
    }
    if (ignitionFlareRef.current) {
      ignitionFlareRef.current.style.opacity = '0';
      ignitionFlareRef.current.style.transform = 'scale3d(0.2, 1, 1)';
    }
    if (shockwaveRef.current) {
      shockwaveRef.current.style.opacity = '0';
      shockwaveRef.current.style.transform = 'translate3d(-50%, -50%, 0) scale(0.3)';
    }

    const startMs = performance.now();

    const step = (now: number) => {
      const elapsed = now - startMs;

      // Smooth curtain fade-in on Replay Intro
      if (isReplay && rootRef.current) {
        if (elapsed < fadeMs) {
          rootRef.current.style.opacity = String(Math.min(1, elapsed / fadeMs));
        } else {
          rootRef.current.style.opacity = '1';
        }
      }

      const timelineMs = Math.max(0, elapsed - fadeMs);

      // Beat transitions (only triggers React setPhase 3 times total)
      if (elapsed >= fadeMs && currentPhase === 'fadein') {
        currentPhase = 'fill';
        setPhase('fill');
      }
      if (elapsed >= beat1End && currentPhase === 'fill') {
        currentPhase = 'ignite';
        setPhase('ignite');
      }
      if (elapsed >= beat2End && currentPhase === 'ignite') {
        currentPhase = 'split';
        setPhase('split');
      }
      if (elapsed >= heroRevealAt && !heroRevealedFired) {
        heroRevealedFired = true;
        callbacksRef.current.onRevealHero();
      }

      // Beat 1 (0ms - 850ms): Liquid fill, emblem stroke, telemetry & 00%-100% laser
      if (timelineMs <= 850) {
        const raw = Math.min(1, timelineMs / 850);
        // Smooth easeOutCubic for counter/laser velocity
        const p = 1 - Math.pow(1 - raw, 2.15);
        const pct = Math.min(100, Math.round(p * 100));

        // 1) Molten liquid-wave clip-path fill on QUICKBITE
        if (wordmarkFillRef.current) {
          const topY = 100 - p * 100;
          const wave = p > 0.03 && p < 0.98 ? Math.sin(raw * Math.PI * 3) * 3.8 : 0;
          const y0 = Math.max(0, topY - wave);
          const y1 = Math.max(0, topY + wave * 0.75);
          const y2 = Math.max(0, topY - wave * 0.85);
          const y3 = Math.max(0, topY + wave * 0.6);
          wordmarkFillRef.current.style.clipPath = `polygon(0% ${y0}%, 28% ${y1}%, 58% ${y2}%, 82% ${y3}%, 100% ${y0}%, 100% 100%, 0% 100%)`;
        }

        // 2) Geometric emblem SVG stroke path drawing
        if (emblemBoxRef.current) {
          const boxProg = Math.min(1, raw / 0.55);
          emblemBoxRef.current.style.strokeDashoffset = String((1 - boxProg) * 100);
        }
        if (emblemStrokeRef.current) {
          const glyphProg = Math.max(0, Math.min(1, (raw - 0.14) / 0.68));
          emblemStrokeRef.current.style.strokeDashoffset = String((1 - glyphProg) * 100);
        }
        if (emblemSparkRef.current) {
          const sparkProg = Math.max(0, Math.min(1, (raw - 0.68) / 0.25));
          emblemSparkRef.current.style.transform = `scale(${sparkProg})`;
          emblemSparkRef.current.style.opacity = String(sparkProg);
        }

        // 3) Center 2px Flame-Red laser & JetBrains Mono percentage counter
        if (laserFillRef.current) {
          laserFillRef.current.style.transform = `scale3d(${p}, 1, 1)`;
        }
        if (counterTextRef.current) {
          counterTextRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
        }

        // 4) Telemetry phase text cycling cleanly at 3 thresholds
        const tIdx = pct < 38 ? 0 : pct < 78 ? 1 : 2;
        if (tIdx !== lastTelemetryIdx && telemetryTextRef.current) {
          lastTelemetryIdx = tIdx;
          telemetryTextRef.current.textContent = TELEMETRY_MESSAGES[tIdx];
        }
      } else {
        // Lock Beat 1 visuals at 100%
        if (wordmarkFillRef.current) {
          wordmarkFillRef.current.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
        }
        if (laserFillRef.current) {
          laserFillRef.current.style.transform = 'scale3d(1, 1, 1)';
        }
        if (counterTextRef.current) {
          counterTextRef.current.textContent = '100%';
        }
        if (lastTelemetryIdx !== 2 && telemetryTextRef.current) {
          lastTelemetryIdx = 2;
          telemetryTextRef.current.textContent = TELEMETRY_MESSAGES[2];
        }
      }

      // Beat 2 (850ms - 1150ms): Optical Seam Ignition Flare & Shockwave
      if (timelineMs > 850 && timelineMs <= 1240) {
        const b2 = Math.min(1, (timelineMs - 850) / 300);
        const flareOpacity = Math.sin(b2 * Math.PI);
        if (ignitionFlareRef.current) {
          ignitionFlareRef.current.style.opacity = String(flareOpacity);
          ignitionFlareRef.current.style.transform = `scale3d(${0.35 + b2 * 0.85}, ${1 + flareOpacity * 1.4}, 1)`;
        }
        if (shockwaveRef.current) {
          shockwaveRef.current.style.opacity = String(flareOpacity * 0.72);
          shockwaveRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${0.25 + b2 * 2.4})`;
        }
      } else if (timelineMs > 1240) {
        if (ignitionFlareRef.current) {
          ignitionFlareRef.current.style.opacity = '0';
        }
        if (shockwaveRef.current) {
          shockwaveRef.current.style.opacity = '0';
        }
      }

      if (elapsed < beat3End) {
        rafId = requestAnimationFrame(step);
      } else {
        setPhase('done');
        callbacksRef.current.onComplete();
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [active, isReplay, runKey]);

  if (!active || phase === 'done') {
    return null;
  }

  const isIgniting = phase === 'ignite';
  const isSplitting = phase === 'split';

  return (
    <div
      ref={rootRef}
      data-testid="opening-curtain"
      data-intro-phase={phase}
      aria-hidden={isSplitting}
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-150 ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Upper Espresso-Obsidian Panel */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0E0B0A] border-b border-[#D92B24]/75 shadow-[0_2px_26px_rgba(217,43,36,0.45)] transition-transform duration-500 will-change-transform"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
          transform: isSplitting
            ? 'translate3d(0, -100%, 0)'
            : 'translate3d(0, 0, 0)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 90%, rgba(217, 43, 36, 0.16) 0%, rgba(14, 11, 10, 0) 68%)',
          }}
        />
      </div>

      {/* Lower Espresso-Obsidian Panel */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0E0B0A] border-t border-[#D92B24]/75 shadow-[0_-2px_26px_rgba(217,43,36,0.45)] transition-transform duration-500 will-change-transform"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
          transform: isSplitting
            ? 'translate3d(0, 100%, 0)'
            : 'translate3d(0, 0, 0)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 10%, rgba(217, 43, 36, 0.14) 0%, rgba(14, 11, 10, 0) 68%)',
          }}
        />
      </div>

      {/* Center Horizontal 2px Laser Seam + Beat 2 Optical Ignition Flare */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 transition-opacity duration-200 ${
          isSplitting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="h-[2px] w-full bg-white/8">
          <div
            ref={laserFillRef}
            className="h-full w-full origin-center bg-gradient-to-r from-[#D92B24] via-[#FF5A4E] to-[#F59E0B] shadow-[0_0_16px_rgba(217,43,36,0.9)] will-change-transform"
            style={{ transform: 'scale3d(0, 1, 1)' }}
          />
        </div>

        {/* Beat 2 Optical Energy Pulse along Center Seam */}
        <div
          ref={ignitionFlareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[6px] origin-center rounded-full blur-[2px] will-change-transform"
          style={{
            opacity: 0,
            background:
              'linear-gradient(90deg, rgba(217,43,36,0) 0%, rgba(255,90,78,0.95) 28%, rgba(252,211,77,1) 50%, rgba(255,90,78,0.95) 72%, rgba(217,43,36,0) 100%)',
          }}
        />

        {/* Optical Shockwave Ring */}
        <div
          ref={shockwaveRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 rounded-full border border-[#FCD34D]/65 shadow-[0_0_32px_rgba(217,43,36,0.75)] will-change-transform"
          style={{
            opacity: 0,
            transform: 'translate3d(-50%, -50%, 0) scale(0.3)',
          }}
        />
      </div>

      {/* Centered Emblem, Liquid-Fill Display Wordmark & Telemetry HUD */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-200 ${
          isSplitting
            ? 'opacity-0 scale-95'
            : isIgniting
              ? 'opacity-90 scale-[0.99]'
              : 'opacity-100 scale-100'
        }`}
      >
        {/* Geometric QuickBite Emblem Drawing Its SVG Stroke Path */}
        <div className="mb-4 flex items-center justify-center">
          <svg
            width="54"
            height="54"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <rect
              ref={emblemBoxRef}
              x="1.5"
              y="1.5"
              width="33"
              height="33"
              rx="9"
              pathLength={100}
              stroke="#D92B24"
              strokeWidth="1.6"
              strokeDasharray="100"
              strokeDashoffset="100"
            />
            <path
              ref={emblemStrokeRef}
              d="M11.5 11.5H19.5C22.8 11.5 25 13.4 25 16.4C25 19.4 22.8 21.3 19.5 21.3H14L22.5 26"
              pathLength={100}
              stroke="#FAF9F4"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="100"
              strokeDashoffset="100"
            />
            <circle
              ref={emblemSparkRef}
              cx="12.5"
              cy="25"
              r="2.2"
              fill="#F59E0B"
              style={{
                transformOrigin: '12.5px 25px',
                transform: 'scale(0)',
                opacity: 0,
              }}
            />
          </svg>
        </div>

        {/* Outlined + Molten Flame-Red Liquid-Wave Filled QUICKBITE Display Wordmark */}
        <div className="relative select-none -mt-2 mb-12">
          <span
            className="block font-display text-5xl sm:text-7xl md:text-[88px] font-extrabold tracking-[-0.04em] leading-none text-transparent"
            style={{
              WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.24)',
            }}
          >
            QUICKBITE
          </span>

          <span
            ref={wordmarkFillRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block font-display text-5xl sm:text-7xl md:text-[88px] font-extrabold tracking-[-0.04em] leading-none bg-gradient-to-t from-[#D92B24] via-[#FF5A4E] to-[#F59E0B] bg-clip-text text-transparent"
            style={{
              clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
            }}
          >
            QUICKBITE
          </span>
        </div>

        {/* Precision Telemetry HUD Under the Seam */}
        <div className="mt-4 flex w-full max-w-[460px] items-center justify-between gap-4 font-mono-num text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 text-white/75 min-w-0">
            <span
              aria-hidden="true"
              className="qb-intro-emerald-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,0.9)]"
            />
            <span
              ref={telemetryTextRef}
              className="truncate font-medium tracking-[0.14em]"
            >
              INITIALIZING ADCET MENU...
            </span>
          </div>

          <span
            ref={counterTextRef}
            className="shrink-0 font-bold tracking-[0.08em] text-[#F59E0B]"
          >
            00%
          </span>
        </div>
      </div>

      {/* Discreet Bottom-Right Skip Button */}
      {!isSplitting && (
        <button
          type="button"
          onClick={onSkip}
          className="pointer-events-auto absolute bottom-6 right-6 z-30 rounded-full border border-white/15 bg-white/6 px-4 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-[#D92B24] hover:bg-[#D92B24] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
        >
          Skip
        </button>
      )}
    </div>
  );
}
