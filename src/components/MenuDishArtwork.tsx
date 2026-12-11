import type { FoodIllustrationKind } from '../config/siteConfig';

interface MenuDishArtworkProps {
  kind: FoodIllustrationKind;
  name: string;
  priceInr: number;
  prepMins: number;
}

const ARTWORK_PALETTES: Record<
  FoodIllustrationKind,
  {
    bgFrom: string;
    bgVia: string;
    bgTo: string;
    accent: string;
    badge: string;
    code: string;
  }
> = {
  chai: {
    bgFrom: '#2C1810',
    bgVia: '#5B2D19',
    bgTo: '#B45309',
    accent: '#F59E0B',
    badge: 'SPICED BREW',
    code: 'QB·01',
  },
  'vada-pav': {
    bgFrom: '#2E110E',
    bgVia: '#7F1D1D',
    bgTo: '#D97706',
    accent: '#FBBF24',
    badge: 'MUMBAI CLASSIC',
    code: 'QB·02',
  },
  samosa: {
    bgFrom: '#2B1B0E',
    bgVia: '#92400E',
    bgTo: '#D97706',
    accent: '#FDE68A',
    badge: 'CRISP PASTRY',
    code: 'QB·03',
  },
  poha: {
    bgFrom: '#29200A',
    bgVia: '#854D0E',
    bgTo: '#CA8A04',
    accent: '#FEF08A',
    badge: 'MORNING FAVORITE',
    code: 'QB·04',
  },
  pakora: {
    bgFrom: '#26140D',
    bgVia: '#9A3412',
    bgTo: '#EA580C',
    accent: '#FED7AA',
    badge: 'HOT FRITTER',
    code: 'QB·05',
  },
  frooti: {
    bgFrom: '#1C240E',
    bgVia: '#15803D',
    bgTo: '#D97706',
    accent: '#FDE047',
    badge: 'CHILLED DRINK',
    code: 'QB·06',
  },
  idli: {
    bgFrom: '#18181B',
    bgVia: '#3F3F46',
    bgTo: '#B45309',
    accent: '#FAF9F4',
    badge: 'STEAMED LIGHT',
    code: 'QB·07',
  },
  maggi: {
    bgFrom: '#3B0D0C',
    bgVia: '#B91C1C',
    bgTo: '#D97706',
    accent: '#FDE047',
    badge: 'CAMPUS NOODLES',
    code: 'QB·08',
  },
  'medu-wada': {
    bgFrom: '#2A180B',
    bgVia: '#92400E',
    bgTo: '#B45309',
    accent: '#FDBA74',
    badge: 'CRUNCHY RING',
    code: 'QB·09',
  },
  'cold-coffee': {
    bgFrom: '#1A120E',
    bgVia: '#452719',
    bgTo: '#78350F',
    accent: '#FDE68A',
    badge: 'ICED ESPRESSO',
    code: 'QB·10',
  },
  sandwich: {
    bgFrom: '#14261B',
    bgVia: '#166534',
    bgTo: '#CA8A04',
    accent: '#DCFCE7',
    badge: 'TOASTED TRIPLE',
    code: 'QB·11',
  },
  dosa: {
    bgFrom: '#2B180B',
    bgVia: '#B45309',
    bgTo: '#D92B24',
    accent: '#FEF08A',
    badge: 'BUTTER ROAST',
    code: 'QB·12',
  },
  misal: {
    bgFrom: '#360B0B',
    bgVia: '#D92B24',
    bgTo: '#EA580C',
    accent: '#FED7AA',
    badge: 'KOLHAPURI SPICE',
    code: 'QB·13',
  },
};

export function MenuDishArtwork({
  kind,
  name,
  priceInr,
  prepMins,
}: MenuDishArtworkProps) {
  const palette = ARTWORK_PALETTES[kind];

  return (
    <div
      role="img"
      aria-label={`${name} culinary showcase`}
      className="relative h-40 w-full overflow-hidden rounded-2xl p-4 text-white flex flex-col justify-between select-none"
      style={{
        background: `linear-gradient(135deg, ${palette.bgFrom} 0%, ${palette.bgVia} 56%, ${palette.bgTo} 100%)`,
      }}
    >
      {/* Subtle Architectural Concentric Culinary Emblem */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-52 opacity-22 transition-transform duration-300 group-hover:scale-105"
      >
        <circle
          cx="165"
          cy="95"
          r="66"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle
          cx="165"
          cy="95"
          r="46"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
        <circle
          cx="165"
          cy="95"
          r="24"
          fill={palette.accent}
          fillOpacity="0.35"
        />
      </svg>

      {/* Top Row: Editorial Badge & Item Index */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono-num text-[10px] font-bold tracking-[0.18em] uppercase text-white/85">
          {palette.badge}
        </span>
        <span className="font-mono-num text-[11px] font-bold text-white/60">
          {palette.code}
        </span>
      </div>

      {/* Bottom Row: Editorial Culinary Stamp Typography */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div>
          <p
            className="font-display text-lg font-extrabold tracking-[-0.03em] leading-tight"
            style={{ color: palette.accent }}
          >
            {name}
          </p>
          <p className="mt-1 font-mono-num text-[11px] text-white/80">
            ~{prepMins} MIN PREP · FRESH COUNTER
          </p>
        </div>

        <span className="font-mono-num text-xl font-bold text-white shrink-0">
          ₹{priceInr}
        </span>
      </div>
    </div>
  );
}
