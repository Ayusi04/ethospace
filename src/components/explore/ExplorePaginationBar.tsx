import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bookmark } from 'lucide-react';
import { ExplorePageNumber } from '../../types/place';

export interface ExplorePageMeta {
  page: ExplorePageNumber;
  num: string;
  title: string;
  shortLabel: string;
  description: string;
}

export const EXPLORE_PAGES: ExplorePageMeta[] = [
  {
    page: 1,
    num: '01',
    title: 'Explore by Vibe',
    shortLabel: 'By Vibe',
    description:
      'Choose a mood — Dreamy, Peaceful, Cosy, Adventurous, Lively, or Creative — to tune places by atmosphere.',
  },
  {
    page: 2,
    num: '02',
    title: 'Around You',
    shortLabel: 'Around You',
    description:
      'Locate nearby cafés, gardens, bookstores, and cultural rooms around your position or any chosen neighbourhood.',
  },
  {
    page: 3,
    num: '03',
    title: 'Hidden Corners',
    shortLabel: 'Hidden Corners',
    description:
      'Underrated independent cafés, quiet reading windows, and neighbourhood favourites off main boulevards.',
  },
  {
    page: 4,
    num: '04',
    title: 'Explore by Category',
    shortLabel: 'By Category',
    description:
      'Browse across Cafés & Restaurants, Nature & Outdoors, Art & Culture, Photography Spots, Shopping & Markets, and Historical Places.',
  },
  {
    page: 5,
    num: '05',
    title: 'Trending Discoveries',
    shortLabel: 'Trending',
    description:
      'Popular places, community favourites, emotional resonance leaders, and recently contributed destinations.',
  },
];

interface ExploreProgressHeaderProps {
  currentPage: ExplorePageNumber;
  onSelectPage: (page: ExplorePageNumber) => void;
}

export function ExploreProgressHeader({
  currentPage,
  onSelectPage,
}: ExploreProgressHeaderProps) {
  const prefersReduced = useReducedMotion();
  const activeMeta =
    EXPLORE_PAGES.find((p) => p.page === currentPage) ?? EXPLORE_PAGES[0];
  const progressPct = (currentPage / EXPLORE_PAGES.length) * 100;

  return (
    <div className="border-b border-[#F5EFE2]/12 bg-[#0A1A14]">
      <div className="mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-8 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.2em] text-[#D8FF4B]">
                {activeMeta.num} / 05
              </span>
              <span aria-hidden="true" className="text-[#F5EFE2]/25">
                ·
              </span>
              <span className="text-[11px] font-medium text-[#C6B7E2]">
                Structured Discovery Hub
              </span>
            </div>
            <h1
              className="font-display text-2xl font-normal tracking-tight text-[#F5EFE2] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {activeMeta.title}
            </h1>
          </div>

          <div
            aria-label={`Explore page ${activeMeta.num} of 05`}
            className="flex items-center gap-1.5 shrink-0 self-start sm:self-end"
          >
            <span className="font-mono-tabular text-base font-semibold text-[#F5EFE2]">
              {activeMeta.num}
            </span>
            <span className="font-mono-tabular text-xs text-[#C6B7E2]">/ 05</span>
          </div>
        </div>

        {/* Continuous Progress Track */}
        <div className="h-0.5 w-full overflow-hidden bg-[#143025]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
            }
            className="h-full bg-[#D8FF4B]"
          />
        </div>

        {/* Interactive Segmented Chapter Switcher */}
        <nav
          aria-label="Explore discovery chapters"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-1 pb-1"
        >
          {EXPLORE_PAGES.map((item) => {
            const isActive = item.page === currentPage;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => onSelectPage(item.page)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex min-h-[36px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
                  isActive
                    ? 'border-[#D8FF4B]/60 bg-[#143025] text-[#D8FF4B]'
                    : 'border-[#F5EFE2]/10 bg-[#0E231B] text-[#C6B7E2] hover:border-[#F5EFE2]/25 hover:text-[#F5EFE2]'
                }`}
              >
                <span className="font-mono-tabular text-[11px] opacity-80">
                  {item.num}
                </span>
                <span>{item.shortLabel}</span>
                {isActive && !prefersReduced && (
                  <motion.span
                    layoutId="explore-chapter-ink"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#D8FF4B] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

interface ExploreFooterPagerProps {
  currentPage: ExplorePageNumber;
  onSelectPage: (page: ExplorePageNumber) => void;
  onOpenSaved: () => void;
}

export function ExploreFooterPager({
  currentPage,
  onSelectPage,
  onOpenSaved,
}: ExploreFooterPagerProps) {
  const prevMeta =
    currentPage > 1
      ? EXPLORE_PAGES.find((p) => p.page === currentPage - 1) ?? null
      : null;
  const nextMeta =
    currentPage < 5
      ? EXPLORE_PAGES.find((p) => p.page === currentPage + 1) ?? null
      : null;
  const currentMeta =
    EXPLORE_PAGES.find((p) => p.page === currentPage) ?? EXPLORE_PAGES[0];

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-8 pb-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-t border-[#F5EFE2]/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Previous Button (when applicable) */}
        <div className="flex items-center">
          {prevMeta ? (
            <button
              type="button"
              onClick={() => onSelectPage(prevMeta.page)}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-[#F5EFE2]/22 bg-[#143025] px-5 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Previous: <strong className="font-semibold">{prevMeta.title}</strong>
              </span>
            </button>
          ) : (
            <div className="text-xs text-[#C6B7E2]">
              Chapter {currentMeta.num} · Start of your discovery path
            </div>
          )}
        </div>

        {/* Center: Progress Indicator */}
        <div className="flex items-center gap-3 self-start sm:self-center">
          <span className="font-mono-tabular text-xs font-semibold tracking-wider text-[#F5EFE2]">
            {currentMeta.num} / 05
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {EXPLORE_PAGES.map((p) => (
              <button
                key={p.page}
                type="button"
                tabIndex={-1}
                onClick={() => onSelectPage(p.page)}
                className={`h-1.5 rounded-full transition-all ${
                  p.page === currentPage
                    ? 'w-7 bg-[#D8FF4B]'
                    : p.page < currentPage
                    ? 'w-2.5 bg-[#9BE0B8]'
                    : 'w-2.5 bg-[#F5EFE2]/25'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Prominent Next Button on EVERY page */}
        <div className="flex flex-wrap items-center gap-2.5">
          {currentPage === 5 && (
            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#F5EFE2]/22 bg-[#143025] px-5 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>View Saved</span>
            </button>
          )}

          {nextMeta ? (
            <button
              type="button"
              onClick={() => onSelectPage(nextMeta.page)}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#D8FF4B] px-6 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap"
            >
              <span>Next: {nextMeta.title}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectPage(1)}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#D8FF4B] px-6 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap"
            >
              <span>Next: Back to Explore by Vibe</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
