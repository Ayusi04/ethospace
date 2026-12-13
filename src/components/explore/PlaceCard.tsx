import { motion } from 'framer-motion';
import { Accessibility, ArrowUpRight, Bookmark, Building2, Feather, MessageSquareText } from 'lucide-react';
import { useState } from 'react';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { getPlaceEmotionMeta, getSentimentProfile } from '../../services/placeAnalyticsService';
import { PlaceRecord } from '../../types/place';
import { formatCount, formatRating } from '../../utils/formatters';
import { PlacePhoto } from '../common/PlacePhoto';

interface PlaceCardProps {
  place: PlaceRecord;
  index: number;
  isSaved?: boolean;
  onToggleSave?: (placeId: string) => void;
  onViewExperience: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
}

export function PlaceCard({
  place,
  index,
  isSaved = false,
  onToggleSave,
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
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#F5EFE2]/12 bg-[#143025] transition-colors hover:border-[#D8FF4B]/45"
    >
      <div>
        <div
          onClick={() => onViewExperience(place.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onViewExperience(place.id);
            }
          }}
          className="cursor-pointer"
        >
          <PlacePhoto
            placeKey={place.id}
            name={place.name}
            city={place.city}
            address={place.location}
            coordinates={place.coordinates}
            googlePlaceId={place.googlePlaceId}
            supabasePlaceId={place.supabasePlaceId}
            wikiTitle={place.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[place.id]}
            categoryHint={place.supabaseCategory ?? place.category}
            alt={`${place.name} in ${place.city}`}
            variant="preview"
            className="h-44 w-full"
            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E231B]/90 via-[#0E231B]/25 to-transparent" />
            <div className="pointer-events-none absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2">
              <span className="text-[11px] font-medium text-[#F5EFE2]">
                {place.supabaseCategory ?? place.category} · {place.city}, WB
              </span>
              <span
                className="rounded-sm bg-[#0E231B]/85 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold backdrop-blur-sm"
                style={{ color: primaryEmotionMeta.hex }}
              >
                {primaryEmotionMeta.glyph} {place.primaryEmotion}
              </span>
            </div>
          </PlacePhoto>
        </div>

        <div className="p-5 pb-0">
        {/* Editorial unboxed metadata + Radial PEI Indicator */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold leading-snug text-[#F5EFE2] group-hover:text-[#D8FF4B] transition-colors">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#C6B7E2]/80 truncate">{place.location}</p>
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
                stroke="rgba(245, 239, 226, 0.12)"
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
            <span className="font-mono-tabular absolute text-sm font-semibold text-[#F5EFE2]">
              {place.metrics.peiScore}
            </span>
          </div>
        </div>

        {/* Primary & Secondary Emotional Identity Line */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#F5EFE2]/10 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#F5EFE2]">
            <span style={{ color: primaryEmotionMeta.hex }} aria-hidden="true">
              {primaryEmotionMeta.glyph}
            </span>
            <span>{place.primaryEmotion}</span>
            <span aria-hidden="true" className="text-[#F5EFE2]/25">
              /
            </span>
            <span style={{ color: secondaryEmotionMeta.hex }} aria-hidden="true">
              {secondaryEmotionMeta.glyph}
            </span>
            <span className="text-[#C6B7E2]">{place.secondaryEmotion}</span>
          </span>
          <span className={`font-medium ${sentiment.textClass}`}>
            {sentiment.symbol} {sentiment.tier === 'tense' ? 'High Load' : sentiment.tier === 'mixed' ? 'Mixed' : 'Restorative'}
          </span>
        </div>

        {/* Poetic Emotional Identity Excerpt */}
        <p className="mt-3.5 text-xs leading-relaxed text-[#F5EFE2]/85">
          {place.emotionalIdentity}
        </p>

        {/* Emotion Balance Bar */}
        <div className="mt-3.5 space-y-1.5">
          <div aria-label="Emotional balance distribution" className="space-y-1">
            <div className="flex h-1.5 w-full overflow-hidden bg-[#0E231B]">
              <div
                className="bg-[#D8FF4B]"
                style={{ width: `${place.emotions.positive}%` }}
                title={`Positive: ${place.emotions.positive}%`}
              />
              <div
                className="bg-[#C6B7E2]"
                style={{ width: `${place.emotions.neutral}%` }}
                title={`Neutral: ${place.emotions.neutral}%`}
              />
              <div
                className="bg-[#F09B8C]"
                style={{ width: `${place.emotions.negative}%` }}
                title={`Negative / Load: ${place.emotions.negative}%`}
              />
            </div>
            <div className="flex justify-between font-mono-tabular text-[11px] text-[#C6B7E2]">
              <span>+{place.emotions.positive}% pos</span>
              <span>{place.emotions.neutral}% neu</span>
              <span>-{place.emotions.negative}% load</span>
            </div>
          </div>
        </div>

        {/* Spatial Ratings Row */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#F5EFE2]/10 pt-3.5 text-xs">
          <div>
            <span className="flex items-center gap-1 text-[#C6B7E2]">
              <Accessibility className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>Access</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE2]">
              {formatRating(place.metrics.accessibilityRating)}{' '}
              <span className="text-[#C6B7E2]/50">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#C6B7E2]">
              <Building2 className="h-3.5 w-3.5 text-[#C6B7E2]" aria-hidden="true" />
              <span>Infra</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE2]">
              {formatRating(place.metrics.infrastructureRating)}{' '}
              <span className="text-[#C6B7E2]/50">/ 5</span>
            </p>
          </div>
          <div>
            <span className="flex items-center gap-1 text-[#C6B7E2]">
              <MessageSquareText className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
              <span>Logs</span>
            </span>
            <p className="mt-0.5 font-mono-tabular font-medium text-[#F5EFE2]">
              {formatCount(place.experienceCount)}
            </p>
          </div>
        </div>

        {/* Interactive Related Impressions Drawer */}
        {isExpanded && (
          <div className="mt-3.5 border-t border-[#F5EFE2]/10 pt-3 text-xs space-y-2">
            <p className="text-[#C6B7E2] font-medium">Related Sensory Impressions:</p>
            <p className="text-[#F5EFE2]/85 leading-relaxed">
              {place.relatedImpressions.join(' · ')}
            </p>
            {place.observations[0] && (
              <p className="font-editorial italic text-[#C6B7E2] pt-1">
                &ldquo;{place.observations[0].excerpt}&rdquo;
              </p>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center justify-between gap-2 px-5 pb-5 pt-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#C6B7E2] hover:text-[#F5EFE2] transition-colors whitespace-nowrap"
          >
            {isExpanded ? 'Less' : 'Impressions'}
          </button>
          <button
            type="button"
            onClick={() => onShareForPlace(place.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors whitespace-nowrap"
          >
            <Feather className="h-3 w-3" aria-hidden="true" />
            <span>Add Feeling</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(place.id)}
              aria-label={isSaved ? `Remove ${place.name} from Saved` : `Save ${place.name}`}
              aria-pressed={isSaved}
              className={`flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-md border transition-colors ${
                isSaved
                  ? 'border-[#D8FF4B] bg-[#D8FF4B] text-[#0E231B]'
                  : 'border-[#F5EFE2]/18 bg-[#0E231B] text-[#F5EFE2] hover:border-[#D8FF4B]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onViewExperience(place.id)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D8FF4B]/45 bg-[#D8FF4B]/12 px-3 py-1.5 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Experience</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
