import { motion } from 'framer-motion';
import { Accessibility, ArrowUpRight, Building2, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import { getSentimentProfile } from '../../services/placeAnalyticsService';
import { PlaceRecord } from '../../types/place';
import { formatCount, formatRating, getAccessibilityLabel } from '../../utils/formatters';

interface PlaceCardProps {
  place: PlaceRecord;
  index: number;
  onViewExperience: (placeId: string) => void;
}

export function PlaceCard({ place, index, onViewExperience }: PlaceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const sentiment = getSentimentProfile(place.metrics.peiScore);

  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset =
    ringCircumference - (place.metrics.peiScore / 100) * ringCircumference;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3 }}
      className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0D121D] p-5 transition-colors hover:border-sky-400/40"
    >
      <div>
        {/* Clean unboxed metadata header + PEI Radial Indicator */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span>{place.category}</span>
              <span aria-hidden="true">·</span>
              <span>{place.city}, WB</span>
            </div>
            <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-slate-50 group-hover:text-sky-200 transition-colors">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400 truncate">{place.location}</p>
          </div>

          {/* Distinct Visual Emotional Score Gauge */}
          <div
            className="relative flex h-13 w-13 shrink-0 items-center justify-center"
            title={`Place Experience Index: ${place.metrics.peiScore}/100`}
          >
            <svg viewBox="0 0 48 48" className="h-13 w-13 -rotate-90" aria-hidden="true">
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="3.5"
              />
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                stroke={sentiment.accentHex}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <span className="font-mono-tabular absolute text-sm font-semibold text-slate-100">
              {place.metrics.peiScore}
            </span>
          </div>
        </div>

        {/* Distinct Emotional Indicator (Symbol + Text, never hue-only) */}
        <div className="mt-4 flex items-center justify-between border-y border-slate-800/70 py-2.5 text-xs">
          <span className={`font-medium ${sentiment.textClass}`}>
            <span aria-hidden="true" className="mr-1.5">
              {sentiment.symbol}
            </span>
            {sentiment.label}
          </span>
          <span className="font-mono-tabular text-slate-400">PEI Score</span>
        </div>

        {/* Dominant Emotions + Sentiment Spectrum Bar */}
        <div className="mt-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300">
            <span className="text-slate-400">Dominant:</span>
            {place.emotions.dominantEmotions.slice(0, 3).map((emotion, idx) => (
              <span key={emotion.label} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-600">
                    /
                  </span>
                )}
                <span className="font-medium text-slate-100">{emotion.label}</span>
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  {emotion.intensity}%
                </span>
              </span>
            ))}
          </div>

          {/* 3-segment emotional balance bar */}
          <div aria-label="Emotional balance distribution" className="space-y-1">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
              <div
                className="bg-teal-400"
                style={{ width: `${place.emotions.positive}%` }}
                title={`Positive: ${place.emotions.positive}%`}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${place.emotions.neutral}%` }}
                title={`Neutral: ${place.emotions.neutral}%`}
              />
              <div
                className="bg-rose-400"
                style={{ width: `${place.emotions.negative}%` }}
                title={`Negative: ${place.emotions.negative}%`}
              />
            </div>
            <div className="flex justify-between font-mono-tabular text-[11px] text-slate-400">
              <span>+{place.emotions.positive}% pos</span>
              <span>{place.emotions.neutral}% neu</span>
              <span>-{place.emotions.negative}% neg</span>
            </div>
          </div>
        </div>

        {/* Spatial Ratings Row */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/70 pt-3.5 text-xs">
          <div>
            <span className="flex items-center gap-1 text-slate-400">
              <Accessibility className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Access</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-slate-100">
              {formatRating(place.metrics.accessibilityRating)}{' '}
              <span className="text-slate-500">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-slate-400">
              <Building2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Infra</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-slate-100">
              {formatRating(place.metrics.infrastructureRating)}{' '}
              <span className="text-slate-500">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-slate-400">
              <MessageSquareText className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Logs</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-slate-100">
              {formatCount(place.experienceCount)}
            </p>
          </div>
        </div>

        {/* Interactive inline detail toggle */}
        {isExpanded && (
          <div className="mt-3.5 border-t border-slate-800/70 pt-3 text-xs leading-relaxed text-slate-300 space-y-1.5">
            <p className="text-slate-200 font-medium">
              {getAccessibilityLabel(place.metrics.accessibilityRating)}
            </p>
            <p>{place.emotionalIdentity}</p>
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="text-xs font-medium text-slate-400 hover:text-slate-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
        >
          {isExpanded ? 'Hide quick insight' : 'Quick insight'}
        </button>

        <button
          type="button"
          onClick={() => onViewExperience(place.id)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <span>View Experience</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
