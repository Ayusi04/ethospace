import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, Flame, Grid, MapPin, Sparkles } from 'lucide-react';
import { ExplorePageNumber } from '../../types/place';
import { EXPLORE_PAGES } from './ExplorePaginationBar';

interface HomeChaptersBridgeProps {
  onOpenExplorePage: (page: ExplorePageNumber) => void;
}

const CHAPTER_ICONS: Record<ExplorePageNumber, typeof Sparkles> = {
  1: Sparkles,
  2: MapPin,
  3: Compass,
  4: Grid,
  5: Flame,
};

export function HomeChaptersBridge({
  onOpenExplorePage,
}: HomeChaptersBridgeProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="home-chapters-heading"
      className="border-t border-[#F5EFE2]/10 bg-[#0A1A14] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#D8FF4B]">
              Five-Chapter Discovery Path
            </p>
            <h2
              id="home-chapters-heading"
              className="font-display text-3xl font-normal tracking-tight text-[#F5EFE2] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Start where your mood or curiosity leads.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenExplorePage(1)}
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[#D8FF4B] px-6 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap sm:self-end"
          >
            <span>Enter Explore (01 / 05)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {EXPLORE_PAGES.map((chapter, idx) => {
            const Icon = CHAPTER_ICONS[chapter.page];
            return (
              <motion.button
                key={chapter.page}
                type="button"
                onClick={() => onOpenExplorePage(chapter.page)}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                className="group flex flex-col justify-between border border-[#F5EFE2]/12 bg-[#143025] p-5 text-left hover:border-[#D8FF4B]/65 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular font-semibold text-[#D8FF4B]">
                      {chapter.num}
                    </span>
                    <Icon
                      className="h-4 w-4 text-[#C6B7E2] group-hover:text-[#D8FF4B] transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-medium text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                    {chapter.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#C6B7E2]">
                    {chapter.description}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
                  <span>Open Chapter</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
