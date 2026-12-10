import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import {
  EmotionCategory,
  ObservatoryAggregateSummary,
  PlaceRecord,
} from '../../types/place';
import { formatCoordinates } from '../../utils/formatters';

interface EmotionalIntelligencePanelProps {
  places: PlaceRecord[];
  summary: ObservatoryAggregateSummary;
  activeEmotion: EmotionCategory | 'All';
  onSelectEmotion: (emotion: EmotionCategory | 'All') => void;
  onSelectPlace: (placeId: string) => void;
  onLocateOnMap: (placeId: string) => void;
}

export function EmotionalIntelligencePanel({
  places,
  summary,
  activeEmotion,
  onSelectEmotion,
  onSelectPlace,
  onLocateOnMap,
}: EmotionalIntelligencePanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hoveredEmotion, setHoveredEmotion] = useState<EmotionCategory | null>(null);

  const focusedEmotion: EmotionCategory =
    hoveredEmotion ??
    (activeEmotion !== 'All' ? activeEmotion : summary.emotionCategoryTotals[0]?.emotion ?? 'Peaceful');

  const focusedMeta =
    EMOTION_CATEGORIES.find((e) => e.id === focusedEmotion) ?? EMOTION_CATEGORIES[0];

  const hotspotPlaces = [...places]
    .sort(
      (a, b) =>
        (b.emotionWeights[focusedEmotion] ?? 0) -
        (a.emotionWeights[focusedEmotion] ?? 0)
    )
    .slice(0, 4);

  const locationChartData = places.slice(0, 7).map((place) => ({
    id: place.id,
    shortName:
      place.name.length > 18 ? `${place.name.slice(0, 17).trim()}…` : place.name,
    Positive: place.emotions.positive,
    Neutral: place.emotions.neutral,
    Negative: place.emotions.negative,
  }));

  if (places.length === 0) {
    return null;
  }

  return (
    <section
      id="emotional-patterns"
      className="mt-12 border border-[#F5EFE2]/12 bg-[#122A20] p-5 sm:p-8 transition-colors duration-500"
      style={{
        backgroundImage: `radial-gradient(circle at 18% 22%, ${focusedMeta.atmosphereBg}, transparent 52%)`,
      }}
    >
      <div className="flex flex-col gap-3 border-b border-[#F5EFE2]/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            Emotion Visualization Lab
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE2] sm:text-3xl">
            How West Bengal Feels
          </h2>
        </div>
        <p className="text-xs text-[#C6B7E2] max-w-md leading-relaxed">
          Click any animated emotion bubble to shift the atmospheric lens, inspect
          geographical hotspots, and compare sentiment distribution across {summary.totalPlaces}{' '}
          places.
        </p>
      </div>

      {/* Part 1: Animated Emotion Bubbles + Interactive Geographical Hotspots */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#C6B7E2]">
            <span>Animated Emotional Resonance Bubbles</span>
            {activeEmotion !== 'All' && (
              <button
                type="button"
                onClick={() => onSelectEmotion('All')}
                className="text-[#D8FF4B] hover:underline underline-offset-4"
              >
                Show all 7 emotions
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 border border-[#F5EFE2]/10 bg-[#0E231B]/85 px-4 py-8 sm:p-8">
            {summary.emotionCategoryTotals.map((item, idx) => {
              const isSelected = activeEmotion === item.emotion;
              const isFocused = focusedEmotion === item.emotion;
              const bubbleSize = Math.max(82, Math.min(134, 68 + Math.round(item.intensity * 0.68)));

              return (
                <motion.button
                  key={item.emotion}
                  type="button"
                  onClick={() =>
                    onSelectEmotion(isSelected ? 'All' : item.emotion)
                  }
                  onMouseEnter={() => setHoveredEmotion(item.emotion)}
                  onMouseLeave={() => setHoveredEmotion(null)}
                  animate={
                    shouldReduceMotion
                      ? { scale: isSelected ? 1.07 : 1 }
                      : {
                          y: [0, idx % 2 === 0 ? -6 : 6, 0],
                          scale: isSelected ? 1.07 : 1,
                        }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.2 }
                      : {
                          y: {
                            duration: 4.2 + idx * 0.45,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          },
                          scale: { duration: 0.2 },
                        }
                  }
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.09 }}
                  style={{
                    width: `${bubbleSize}px`,
                    height: `${bubbleSize}px`,
                    borderColor: isFocused ? item.hex : 'rgba(245, 239, 226, 0.2)',
                    boxShadow: isFocused
                      ? `0 0 28px ${item.hex}33`
                      : '0 8px 20px rgba(0,0,0,0.35)',
                  }}
                  className="flex flex-col items-center justify-center rounded-full border bg-[#143025]/90 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
                >
                  <span
                    className="text-base leading-none"
                    style={{ color: item.hex }}
                    aria-hidden="true"
                  >
                    {item.glyph}
                  </span>
                  <span className="mt-1 text-xs font-semibold text-[#F5EFE2]">
                    {item.emotion}
                  </span>
                  <span className="mt-0.5 font-mono-tabular text-[11px] text-[#C6B7E2]">
                    {item.intensity}%
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Interactive Geographical Hotspots for the Focused Emotion */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#F5EFE2]/10 pb-2.5">
            <div>
              <p className="text-xs text-[#C6B7E2]">Geographical Hotspots for</p>
              <h3 className="mt-0.5 flex items-center gap-2 font-display text-lg font-semibold text-[#F5EFE2]">
                <span style={{ color: focusedMeta.hex }} aria-hidden="true">
                  {focusedMeta.glyph}
                </span>
                <span>{focusedMeta.label}</span>
              </h3>
            </div>
            <span className="text-xs text-[#C6B7E2] text-right max-w-[180px]">
              {focusedMeta.description}
            </span>
          </div>

          <div className="divide-y divide-[#F5EFE2]/10 border border-[#F5EFE2]/10 bg-[#0E231B]/85">
            {hotspotPlaces.map((place) => {
              const weight = place.emotionWeights[focusedEmotion] ?? 0;
              return (
                <div
                  key={place.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#143025] transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.id)}
                      className="text-left text-sm font-medium text-[#F5EFE2] hover:text-[#D8FF4B] truncate block max-w-full"
                    >
                      {place.name}
                    </button>
                    <p className="font-mono-tabular text-[11px] text-[#C6B7E2]">
                      {place.city} · {formatCoordinates(place.coordinates)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className="font-mono-tabular text-xs font-semibold"
                      style={{ color: focusedMeta.hex }}
                    >
                      {weight}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onLocateOnMap(place.id)}
                      aria-label={`Locate ${place.name} on map`}
                      className="rounded-sm border border-[#F5EFE2]/15 p-1.5 text-[#C6B7E2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.id)}
                      aria-label={`Open ${place.name} details`}
                      className="rounded-sm border border-[#F5EFE2]/15 p-1.5 text-[#C6B7E2] hover:border-[#D8FF4B] hover:text-[#D8FF4B] transition-colors"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Part 2: Dynamic Emotion Distribution Charts */}
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#F5EFE2]/10 pt-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-[#F5EFE2]">
              Sentiment Balance Across Filtered Locations (%)
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#C6B7E2]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D8FF4B]" aria-hidden="true" />
                Positive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C6B7E2]" aria-hidden="true" />
                Neutral
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F09B8C]" aria-hidden="true" />
                Sensory Load
              </span>
            </div>
          </div>

          <div className="h-72 w-full border border-[#F5EFE2]/10 bg-[#0E231B]/85 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={locationChartData}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid stroke="rgba(198, 183, 226, 0.09)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#C6B7E2', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(198, 183, 226, 0.16)' }}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={136}
                  tick={{ fill: '#F5EFE2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(216, 255, 75, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#143025',
                    borderColor: 'rgba(245, 239, 226, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE2',
                  }}
                />
                <Bar
                  dataKey="Positive"
                  stackId="emotion"
                  fill="#D8FF4B"
                  onClick={(_data, idx) => {
                    const item = locationChartData[idx];
                    if (item) onSelectPlace(item.id);
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Neutral"
                  stackId="emotion"
                  fill="#C6B7E2"
                  onClick={(_data, idx) => {
                    const item = locationChartData[idx];
                    if (item) onSelectPlace(item.id);
                  }}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Negative"
                  stackId="emotion"
                  fill="#F09B8C"
                  radius={[0, 3, 3, 0]}
                  onClick={(_data, idx) => {
                    const item = locationChartData[idx];
                    if (item) onSelectPlace(item.id);
                  }}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-sm font-medium text-[#F5EFE2]">
            7-Emotion Intensity Spectrum
          </h3>
          <div className="h-72 w-full border border-[#F5EFE2]/10 bg-[#0E231B]/85 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.emotionCategoryTotals}
                margin={{ top: 12, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid stroke="rgba(198, 183, 226, 0.09)" vertical={false} />
                <XAxis
                  dataKey="emotion"
                  tick={{ fill: '#F5EFE2', fontSize: 10 }}
                  axisLine={{ stroke: 'rgba(198, 183, 226, 0.16)' }}
                  tickLine={false}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={48}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#C6B7E2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => `${value}% average footprint`}
                  contentStyle={{
                    backgroundColor: '#143025',
                    borderColor: 'rgba(245, 239, 226, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE2',
                  }}
                />
                <Bar
                  dataKey="intensity"
                  radius={[4, 4, 0, 0]}
                  onClick={(_data, idx) => {
                    const item = summary.emotionCategoryTotals[idx];
                    if (item) {
                      const emo = item.emotion as EmotionCategory;
                      onSelectEmotion(activeEmotion === emo ? 'All' : emo);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {summary.emotionCategoryTotals.map((entry) => (
                    <Cell
                      key={entry.emotion}
                      fill={entry.hex}
                      fillOpacity={
                        activeEmotion === 'All' || activeEmotion === entry.emotion
                          ? 0.9
                          : 0.3
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
