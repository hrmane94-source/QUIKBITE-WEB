import { useState, type MouseEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  SITE_CONFIG,
  type MenuCategory,
  type MenuItem,
} from '../config/siteConfig';
import { filterMenuItems } from '../utils/orderLogic';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';
import { MenuDishArtwork } from './MenuDishArtwork';

interface MenuShowcaseSectionProps {
  quantities: Record<string, number>;
  onAddToSimulator: (itemId: string) => void;
  onJumpToSimulator: () => void;
}

interface SpotlightMenuCardProps {
  item: MenuItem;
  qtyInTray: number;
  onAdd: (id: string) => void;
}

function SpotlightMenuCard({ item, qtyInTray, onAdd }: SpotlightMenuCardProps) {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 160,
    y: 120,
    active: false,
  });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <article
      data-testid={`menu-card-${item.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative rounded-3xl p-[1px] transition-transform duration-200 ease-out hover:-translate-y-1 will-change-transform"
      style={{
        background: spot.active
          ? `radial-gradient(260px circle at ${spot.x}px ${spot.y}px, rgba(217, 43, 36, 0.55), rgba(245, 158, 11, 0.25) 45%, rgba(26, 23, 22, 0.08) 75%)`
          : 'rgba(26, 23, 22, 0.08)',
      }}
    >
      <div className="relative flex h-full flex-col justify-between rounded-[23px] bg-white p-4 qb-shadow-card overflow-hidden">
        {/* Subtle inner cursor spotlight sheen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            spot.active ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: `radial-gradient(240px circle at ${spot.x}px ${spot.y}px, rgba(217, 43, 36, 0.055), transparent 65%)`,
          }}
        />

        <div className="relative z-10">
          <MenuDishArtwork
            kind={item.illustration}
            name={item.name}
            priceInr={item.priceInr}
            prepMins={item.prepMins}
          />

          {/* Unboxed clean metadata line with authentic FSSAI Veg mark */}
          <div className="mt-4 flex items-center gap-2 text-xs text-[#5C5552]">
            <span
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-[#16A34A]"
              title="100% Vegetarian"
              aria-label="Veg"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
            </span>
            <span className="font-medium text-[#16A34A]">Veg</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">~{item.prepMins} mins</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.category}</span>
          </div>

          <h3 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[#1A1716]">
            {item.name}
          </h3>

          <p className="mt-1.5 text-sm text-[#5C5552] leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between gap-3 pt-3 border-t border-[#1A1716]/7">
          <span className="font-mono-num text-xl font-bold text-[#1A1716]">
            ₹{item.priceInr}
          </span>

          <button
            type="button"
            onClick={() => onAdd(item.id)}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
              qtyInTray > 0
                ? 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                : 'bg-[#F2EFE9] text-[#1A1716] hover:bg-[#D92B24] hover:text-white'
            }`}
          >
            {qtyInTray > 0 ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>In Tray ({qtyInTray})</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Tray</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuShowcaseSection({
  quantities,
  onAddToSimulator,
  onJumpToSimulator,
}: MenuShowcaseSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const { ref: revealRef, visible } = useRevealOnScroll<HTMLDivElement>();
  const filteredItems = filterMenuItems(MENU_ITEMS, activeCategory);
  const totalInTray = Object.values(quantities).reduce((sum, n) => sum + n, 0);

  return (
    <section
      id="menu"
      data-testid="campus-menu-section"
      className="scroll-mt-24 py-16 lg:py-24 px-4 sm:px-6 bg-[#F2EFE9]/75 text-[#1A1716]"
    >
      <div
        ref={revealRef}
        className={`mx-auto max-w-[1200px] qb-reveal ${visible ? 'qb-reveal-visible' : ''}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B24]">
              Live Campus Menu · {SITE_CONFIG.pilotCanteenName}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[#1A1716] text-balance">
              Freshly Prepared Campus Favorites at Student-Friendly Prices
            </h2>
            <p className="mt-3 text-base text-[#5C5552]">
              All prices are listed in Indian Rupees (INR) inclusive of taxes, starting at ₹12.
            </p>
          </div>

          {totalInTray > 0 && (
            <button
              type="button"
              onClick={onJumpToSimulator}
              className="self-start lg:self-end inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#1A1716] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D92B24]"
            >
              <span>Pay in App Simulator ({totalInTray})</span>
            </button>
          )}
        </div>

        {/* Sliding Flame-Red Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Menu category filter"
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 qb-hairline w-fit max-w-full"
        >
          {MENU_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-[#D92B24] text-white shadow-sm'
                    : 'text-[#5C5552] hover:text-[#1A1716] hover:bg-[#F2EFE9]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Bento Menu Grid */}
        <div
          data-testid="menu-items-grid"
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredItems.map((item) => (
            <SpotlightMenuCard
              key={item.id}
              item={item}
              qtyInTray={quantities[item.id] ?? 0}
              onAdd={onAddToSimulator}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
