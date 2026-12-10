import { motion } from 'framer-motion';
import { Accessibility, ArrowUpRight, Building2, Feather, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import { getPlaceEmotionMeta, getSentimentProfile } from '../../services/placeAnalyticsService';
import { PlaceRecord } from '../../types/place';
import { formatCount, formatRating } from '../../utils/formatters';

interface PlaceCardProps {
  place: PlaceRecord;
  index: number;
  onViewExperience: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
}

export function PlaceCard({
  place,
  index,
  onViewExperience,
  onShareForPlace,
}: PlaceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const sentiment = getSentimentProfile(place.metrics.peiScore);
  const primaryEmotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
  const secondaryEmotionMeta = getPlaceEmotionMeta(place.secondaryEmotion);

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
      className="group flex flex-col justify-between border border-[#F5EFE6]/12 bg-[#10172B] p-5 transition-colors hover:border-[#5CE1E6]/45"
    >
      <div>
        {/* Editorial unboxed metadata + Radial PEI Indicator */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#B8B2D8]">
              <span>{place.category}</span>
              <span aria-hidden="true">·</span>
              <span>{place.city}, WB</span>
            </div>
            <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#F5EFE6] group-hover:text-[#5CE1E6] transition-colors">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#B8B2D8]/80 truncate">{place.location}</p>
          </div>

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
                stroke="rgba(245, 239, 230, 0.12)"
                strokeWidth="3.5"
              />
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                stroke={primaryEmotionMeta.hex}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <span className="font-mono-tabular absolute text-sm font-semibold text-[#F5EFE6]">
              {place.metrics.peiScore}
            </span>
          </div>
        </div>

        {/* Primary & Secondary Emotional Identity Line */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#F5EFE6]/10 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#F5EFE6]">
            <span style={{ color: primaryEmotionMeta.hex }} aria-hidden="true">
              {primaryEmotionMeta.glyph}
            </span>
            <span>{place.primaryEmotion}</span>
            <span aria-hidden="true" className="text-[#F5EFE6]/25">
              /
            </span>
            <span style={{ color: secondaryEmotionMeta.hex }} aria-hidden="true">
              {secondaryEmotionMeta.glyph}
            </span>
            <span className="text-[#B8B2D8]">{place.secondaryEmotion}</span>
          </span>
          <span className={`font-medium ${sentiment.textClass}`}>
            {sentiment.symbol} {sentiment.tier === 'tense' ? 'High Load' : sentiment.tier === 'mixed' ? 'Mixed' : 'Restorative'}
          </span>
        </div>

        {/* Poetic Emotional Identity Excerpt */}
        <p className="mt-3.5 text-xs leading-relaxed text-[#F5EFE6]/85">
          {place.emotionalIdentity}
        </p>

        {/* Emotion Balance Bar */}
        <div className="mt-3.5 space-y-1.5">
          <div aria-label="Emotional balance distribution" className="space-y-1">
            <div className="flex h-1.5 w-full overflow-hidden bg-[#090D1A]">
              <div
                className="bg-[#5CE1E6]"
                style={{ width: `${place.emotions.positive}%` }}
                title={`Positive: ${place.emotions.positive}%`}
              />
              <div
                className="bg-[#B8B2D8]"
                style={{ width: `${place.emotions.neutral}%` }}
                title={`Neutral: ${place.emotions.neutral}%`}
              />
              <div
                className="bg-[#FF6B6B]"
                style={{ width: `${place.emotions.negative}%` }}
                title={`Negative / Load: ${place.emotions.negative}%`}
              />
            </div>
            <div className="flex justify-between font-mono-tabular text-[11px] text-[#B8B2D8]">
              <span>+{place.emotions.positive}% pos</span>
              <span>{place.emotions.neutral}% neu</span>
              <span>-{place.emotions.negative}% load</span>
            </div>
          </div>
        </div>

        {/* Spatial Ratings Row */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#F5EFE6]/10 pt-3.5 text-xs">
          <div>
            <span className="flex items-center gap-1 text-[#B8B2D8]">
              <Accessibility className="h-3.5 w-3.5 text-[#5CE1E6]" aria-hidden="true" />
              <span>Access</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE6]">
              {formatRating(place.metrics.accessibilityRating)}{' '}
              <span className="text-[#B8B2D8]/50">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#B8B2D8]">
              <Building2 className="h-3.5 w-3.5 text-[#5CE1E6]" aria-hidden="true" />
              <span>Infra</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE6]">
              {formatRating(place.metrics.infrastructureRating)}{' '}
              <span className="text-[#B8B2D8]/50">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#B8B2D8]">
              <MessageSquareText className="h-3.5 w-3.5 text-[#FF6B6B]" aria-hidden="true" />
              <span>Logs</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE6]">
              {formatCount(place.experienceCount)}
            </p>
          </div>
        </div>

        {/* Interactive Related Impressions Drawer */}
        {isExpanded && (
          <div className="mt-3.5 border-t border-[#F5EFE6]/10 pt-3 text-xs space-y-2">
            <p className="text-[#B8B2D8] font-medium">Related Sensory Impressions:</p>
            <p className="text-[#F5EFE6]/85 leading-relaxed">
              {place.relatedImpressions.join(' · ')}
            </p>
            {place.observations[0] && (
              <p className="font-editorial italic text-[#B8B2D8] pt-1">
                &ldquo;{place.observations[0].excerpt}&rdquo;
              </p>
            )}
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#B8B2D8] hover:text-[#F5EFE6] transition-colors whitespace-nowrap"
          >
            {isExpanded ? 'Less' : 'Impressions'}
          </button>
          <button
            type="button"
            onClick={() => onShareForPlace(place.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#B8B2D8] hover:text-[#FF6B6B] transition-colors whitespace-nowrap"
          >
            <Feather className="h-3 w-3" aria-hidden="true" />
            <span>Add Feeling</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onViewExperience(place.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#5CE1E6]/40 bg-[#5CE1E6]/10 px-3 py-1.5 text-xs font-medium text-[#5CE1E6] hover:bg-[#5CE1E6] hover:text-[#090D1A] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Experience</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
