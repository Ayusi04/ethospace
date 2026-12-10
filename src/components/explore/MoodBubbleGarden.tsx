import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import { EmotionCategory, PlaceRecord } from '../../types/place';

interface MoodBubbleGardenProps {
  allPlaces: PlaceRecord[];
  selectedEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  onInspectPlace: (placeId: string) => void;
}

const ORGANIC_SHAPES = [
  '48% 52% 44% 56% / 52% 46% 54% 48%',
  '54% 46% 52% 48% / 44% 56% 46% 54%',
  '44% 56% 48% 52% / 56% 44% 52% 48%',
];

export function MoodBubbleGarden({
  allPlaces,
  selectedEmotion,
  onSelectEmotion,
  onInspectPlace,
}: MoodBubbleGardenProps) {
  const prefersReduced = useReducedMotion();

  const activeMeta =
    selectedEmotion !== 'All'
      ? EMOTION_CATEGORIES.find((e) => e.id === selectedEmotion) ?? null
      : null;

  const matchingPlaces =
    selectedEmotion === 'All'
      ? allPlaces.slice(0, 3)
      : allPlaces
          .filter(
            (p) =>
              p.primaryEmotion === selectedEmotion ||
              p.secondaryEmotion === selectedEmotion ||
              (p.emotionWeights[selectedEmotion] ?? 0) >= 62
          )
          .sort(
            (a, b) =>
              (b.emotionWeights[selectedEmotion] ?? 0) -
              (a.emotionWeights[selectedEmotion] ?? 0)
          )
          .slice(0, 3);

  return (
    <section className="mb-8 border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#F5EFE6]/10 pb-4">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#FF6B6B] uppercase">
            Organic Mood Selector
          </p>
          <h3 className="mt-1 font-editorial text-xl font-normal text-[#F5EFE6] sm:text-2xl">
            How do you want a place to feel?
          </h3>
        </div>

        {selectedEmotion !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectEmotion('All')}
            className="text-xs font-medium text-[#5CE1E6] hover:underline underline-offset-4"
          >
            Release mood filter
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Expanding Animated Mood Bubbles */}
        <div className="lg:col-span-7 flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
          {EMOTION_CATEGORIES.map((emo, idx) => {
            const isSelected = selectedEmotion === emo.id;
            const matchCount = allPlaces.filter(
              (p) =>
                p.primaryEmotion === emo.id ||
                p.secondaryEmotion === emo.id ||
                (p.emotionWeights[emo.id] ?? 0) >= 65
            ).length;

            return (
              <motion.button
                key={emo.id}
                type="button"
                layout={!prefersReduced}
                aria-pressed={isSelected}
                onClick={() => onSelectEmotion(isSelected ? 'All' : emo.id)}
                data-cursor={emo.label}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scale: isSelected ? 1.08 : 1,
                        borderRadius: isSelected
                          ? ORGANIC_SHAPES[idx % ORGANIC_SHAPES.length]
                          : '9999px',
                      }
                }
                whileHover={prefersReduced ? undefined : { scale: isSelected ? 1.1 : 1.06 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{
                  borderColor: isSelected ? emo.hex : 'rgba(245, 239, 230, 0.16)',
                  backgroundColor: isSelected ? '#151E36' : '#090D1A',
                  boxShadow: isSelected
                    ? `0 12px 30px ${emo.hex}26`
                    : '0 4px 12px rgba(0,0,0,0.3)',
                }}
                className={`flex flex-col items-center justify-center border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] ${
                  isSelected
                    ? 'min-h-[108px] min-w-[132px] px-5 py-4'
                    : 'min-h-[86px] min-w-[92px] px-3.5 py-3'
                }`}
              >
                <span
                  className="text-lg leading-none"
                  style={{ color: emo.hex }}
                  aria-hidden="true"
                >
                  {emo.glyph}
                </span>
                <span className="mt-1.5 text-xs font-semibold text-[#F5EFE6] whitespace-nowrap">
                  {emo.label}
                </span>
                <span className="mt-0.5 font-mono-tabular text-[11px] text-[#B8B2D8]">
                  {matchCount} places
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Live Transforming Recommendations Preview */}
        <div className="lg:col-span-5 border border-[#F5EFE6]/10 bg-[#090D1A] p-4 sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedEmotion}
              initial={prefersReduced ? undefined : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#5CE1E6]">
                  {activeMeta
                    ? `${activeMeta.glyph} ${activeMeta.label} Resonance`
                    : 'All Emotional Atmospheres'}
                </p>
                <span className="font-mono-tabular text-[11px] text-[#B8B2D8]">
                  Top {matchingPlaces.length} matches
                </span>
              </div>

              {activeMeta && (
                <p className="font-editorial italic text-sm text-[#F5EFE6]/85">
                  {activeMeta.description}
                </p>
              )}

              <div className="divide-y divide-[#F5EFE6]/10">
                {matchingPlaces.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => onInspectPlace(place.id)}
                    className="group flex w-full items-center justify-between gap-3 py-2.5 text-left hover:text-[#5CE1E6] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F5EFE6] group-hover:text-[#5CE1E6] truncate">
                        {place.name}
                      </p>
                      <p className="text-xs text-[#B8B2D8] truncate">
                        {place.city} · {place.primaryEmotion}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#B8B2D8] group-hover:text-[#5CE1E6] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
