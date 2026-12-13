import { User as SupabaseUser } from '@supabase/supabase-js';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Accessibility,
  AlertCircle,
  ArrowLeft,
  Building2,
  Clock,
  Compass,
  Edit3,
  ExternalLink,
  Feather,
  Globe,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ATLAS_LANDMARK_WIKI_TITLES } from '../../data/landmarkWikiTitles';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import { usePlaceFullDetails } from '../../hooks/usePlaceMedia';
import {
  buildMlPipelinePayload,
  getObservationBadgeStyle,
  getPlaceEmotionMeta,
  getSentimentProfile,
} from '../../services/placeAnalyticsService';
import {
  createReview,
  deleteReview,
  fetchReviews,
  resolveSupabasePlaceUuid,
  updateReview,
} from '../../services/supabaseService';
import { PlaceRecord } from '../../types/place';
import { DatabaseReview } from '../../types/supabase';
import {
  formatCoordinates,
  formatCount,
  formatRating,
  getAccessibilityLabel,
} from '../../utils/formatters';
import { sanitizeExternalUrl } from '../../utils/security';
import { PlacePhotoGallery } from '../common/PlacePhoto';

interface LocationDetailViewProps {
  place: PlaceRecord;
  onBack: () => void;
  onOpenOnMap: (placeId: string) => void;
  onShareForPlace: (placeId: string) => void;
  authUser?: SupabaseUser | null;
}

export function LocationDetailView({
  place,
  onBack,
  onOpenOnMap,
  onShareForPlace,
  authUser,
}: LocationDetailViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const sentiment = getSentimentProfile(place.metrics.peiScore);
  const primaryEmotionMeta = getPlaceEmotionMeta(place.primaryEmotion);
  const mlPreview = buildMlPipelinePayload(place);

  const { details, isLoading: isLoadingMedia } = usePlaceFullDetails({
    placeKey: place.id,
    name: place.name,
    city: place.city,
    address: place.location,
    coordinates: place.coordinates,
    googlePlaceId: place.googlePlaceId,
    supabasePlaceId: place.supabasePlaceId,
    wikiTitle: place.wikiTitle ?? ATLAS_LANDMARK_WIKI_TITLES[place.id],
    categoryHint: place.supabaseCategory ?? place.category,
  });

  const directionsHref =
    sanitizeExternalUrl(details?.googleMapsUri) ??
    `https://www.openstreetmap.org/directions?to=${place.coordinates.lat}%2C${place.coordinates.lng}`;
  const safeWebsiteUri = sanitizeExternalUrl(details?.websiteUri);

  // Supabase Community Reviews integration
  const supabasePlaceId = resolveSupabasePlaceUuid(place);
  const [communityReviews, setCommunityReviews] = useState<DatabaseReview[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newHoverRating, setNewHoverRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState(0);
  const [editComment, setEditComment] = useState('');
  const [isUpdatingReview, setIsUpdatingReview] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  const loadCommunityReviews = useCallback(async () => {
    if (!supabasePlaceId) {
      setCommunityReviews([]);
      return;
    }
    setIsLoadingReviews(true);
    setReviewsError(null);
    try {
      const res = await fetchReviews(supabasePlaceId);
      if (res.error) {
        setReviewsError(res.error);
      } else {
        setCommunityReviews(res.reviews);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setReviewsError(msg);
    } finally {
      setIsLoadingReviews(false);
    }
  }, [supabasePlaceId]);

  useEffect(() => {
    loadCommunityReviews();
  }, [loadCommunityReviews]);

  const userOwnReview = authUser
    ? communityReviews.find((r) => r.user_id === authUser.id)
    : null;

  const averageCommunityRating =
    communityReviews.length > 0
      ? (
          communityReviews.reduce((sum, r) => sum + r.rating, 0) /
          communityReviews.length
        ).toFixed(1)
      : null;

  const handleCreateReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabasePlaceId || !authUser) return;
    setIsSubmittingReview(true);
    setReviewNotice(null);
    setReviewsError(null);
    try {
      const res = await createReview(supabasePlaceId, newRating, newComment);
      if (res.error) {
        setReviewsError(res.error);
      } else if (res.review) {
        setCommunityReviews((prev) => [
          res.review!,
          ...prev.filter((r) => r.id !== res.review!.id),
        ]);
        setShowAddForm(false);
        setNewComment('');
        setNewRating(5);
        setReviewNotice('Your review has been published.');
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleStartEdit = (rev: DatabaseReview) => {
    setEditingReviewId(rev.id);
    setEditRating(rev.rating);
    setEditComment(rev.comment ?? '');
    setReviewNotice(null);
    setReviewsError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingReviewId || !authUser) return;
    setIsUpdatingReview(true);
    setReviewNotice(null);
    setReviewsError(null);
    try {
      const res = await updateReview(editingReviewId, editRating, editComment);
      if (res.error) {
        setReviewsError(res.error);
      } else if (res.review) {
        setCommunityReviews((prev) =>
          prev.map((r) => (r.id === res.review!.id ? res.review! : r))
        );
        setEditingReviewId(null);
        setReviewNotice('Your review has been updated.');
      }
    } finally {
      setIsUpdatingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!authUser) return;
    setDeletingReviewId(reviewId);
    setReviewNotice(null);
    setReviewsError(null);
    try {
      const res = await deleteReview(reviewId);
      if (res.error) {
        setReviewsError(res.error);
      } else {
        setCommunityReviews((prev) => prev.filter((r) => r.id !== reviewId));
        setReviewNotice('Your review has been removed.');
      }
    } finally {
      setDeletingReviewId(null);
    }
  };

  const ringRadius = 48;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset =
    ringCircumference - (place.metrics.peiScore / 100) * ringCircumference;

  const emotionDistribution = [
    { name: 'Positive', value: place.emotions.positive, color: '#D8FF4B' },
    { name: 'Neutral', value: place.emotions.neutral, color: '#C6B7E2' },
    { name: 'Sensory Load', value: place.emotions.negative, color: '#F09B8C' },
  ];

  const emotionSpectrumData = EMOTION_CATEGORIES.map((meta) => ({
    label: meta.label,
    intensity: place.emotionWeights[meta.id] ?? 0,
    color: meta.hex,
  }));

  const radarData = [
    { dimension: 'Accessibility', score: Number((place.metrics.accessibilityRating * 20).toFixed(0)) },
    { dimension: 'Infrastructure', score: Number((place.metrics.infrastructureRating * 20).toFixed(0)) },
    { dimension: 'Navigation', score: Number((place.metrics.navigationRating * 20).toFixed(0)) },
    { dimension: 'Sensory Comfort', score: Number((place.metrics.sensoryComfort * 20).toFixed(0)) },
    { dimension: 'Safety Feel', score: Number((place.metrics.safetyPerception * 20).toFixed(0)) },
  ];

  return (
    <motion.article
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, clipPath: 'inset(0 0 8% 0)', y: 18 }
      }
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { opacity: 1, clipPath: 'inset(0 0 0% 0)', y: 0 }
      }
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE2]/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-md border border-[#F5EFE2]/15 bg-[#143025] px-3.5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Atlas</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-[#C6B7E2]">
            <span>{place.supabaseCategory ?? place.category}</span>
            <span aria-hidden="true">/</span>
            <span>{place.city}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#F5EFE2] font-medium">{place.name}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onShareForPlace(place.id)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0"
          >
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Share Your Experience</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenOnMap(place.id)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D8FF4B]/45 bg-[#D8FF4B]/10 px-3.5 py-2 text-xs font-medium text-[#D8FF4B] hover:bg-[#D8FF4B] hover:text-[#0E231B] transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locate on Map</span>
          </button>
        </div>
      </div>

      {/* Place Hero + Overall Place Experience Index (PEI) */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div
          className="lg:col-span-8 border border-[#F5EFE2]/15 bg-[#143025] p-6 sm:p-8 flex flex-col justify-between"
          style={{
            backgroundImage: `radial-gradient(circle at 86% 14%, ${primaryEmotionMeta.atmosphereBg}, transparent 55%)`,
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6B7E2]">
              <span>{place.location}</span>
              <span aria-hidden="true">·</span>
              <span>{place.district} District, West Bengal</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatCoordinates(place.coordinates)}</span>
            </div>

            <h1 className="mt-2.5 font-display text-2xl font-semibold text-[#F5EFE2] sm:text-3xl lg:text-4xl text-balance">
              {place.name}
            </h1>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F5EFE2]/85">
              {place.overview}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#F5EFE2]/10 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#C6B7E2]">Physical Identity</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F5EFE2]/90">
                {place.physicalIdentity}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#D8FF4B]">Emotional Identity</p>
              <p className="mt-1.5 font-editorial italic text-base leading-relaxed text-[#F5EFE2]">
                &ldquo;{place.emotionalIdentity}&rdquo;
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#F5EFE2]/10 pt-4 text-xs text-[#C6B7E2]">
            <span className="text-[#F5EFE2] font-medium">Related Impressions:</span>
            {place.relatedImpressions.map((imp, idx) => (
              <span key={imp} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                <span>{imp}</span>
              </span>
            ))}
          </div>
        </div>

        {/* PEI Radial Score Panel */}
        <div className="lg:col-span-4 border border-[#F5EFE2]/15 bg-[#122A20] p-6 sm:p-7 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between text-xs text-[#C6B7E2]">
            <span>Place Experience Index (PEI)</span>
            <span className="font-mono-tabular">{formatCount(place.experienceCount)} logs</span>
          </div>

          <div className="relative my-5 flex h-36 w-36 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke="rgba(245, 239, 226, 0.12)"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                fill="none"
                stroke={primaryEmotionMeta.hex}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono-tabular text-4xl font-semibold text-[#F5EFE2]">
                {place.metrics.peiScore}
              </span>
              <span className="font-mono-tabular text-xs text-[#C6B7E2]">out of 100</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#F5EFE2]">
              <span style={{ color: primaryEmotionMeta.hex }} aria-hidden="true">
                {primaryEmotionMeta.glyph}{' '}
              </span>
              {place.primaryEmotion} ·{' '}
              <span className={sentiment.textClass}>{sentiment.label}</span>
            </p>
            <p className="text-xs leading-relaxed text-[#C6B7E2]">
              {sentiment.description}
            </p>
            <p className="pt-2 text-[11px] text-[#C6B7E2]">
              Demonstration baseline + browser-saved reflections
            </p>
          </div>
        </div>
      </div>

      {/* Real-World Place Photography & Live Place Facts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <PlacePhotoGallery
            placeName={place.name}
            photos={details?.photos ?? []}
            isLoading={isLoadingMedia}
            coordinates={place.coordinates}
            categoryHint={place.supabaseCategory ?? place.category}
          />
        </div>

        <div className="lg:col-span-5 border border-[#F5EFE2]/15 bg-[#143025] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5EFE2]/10 pb-3">
            <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
              Live Place Profile
            </h2>
            {details?.rating != null ? (
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#0E231B] px-2.5 py-1 text-xs font-medium text-[#D8FF4B]">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="font-mono-tabular">{details.rating.toFixed(1)}</span>
                {details.userRatingCount != null && (
                  <span className="text-[#C6B7E2]">
                    ({details.userRatingCount.toLocaleString()} reviews)
                  </span>
                )}
              </span>
            ) : isLoadingMedia ? (
              <span className="font-mono-tabular text-[11px] text-[#C6B7E2] animate-pulse">
                Loading live details...
              </span>
            ) : null}
          </div>

          {details?.editorialSummary && (
            <p className="text-sm leading-relaxed text-[#F5EFE2]/88">
              {details.editorialSummary}
            </p>
          )}

          <div className="space-y-1 text-xs">
            <p className="font-medium text-[#C6B7E2]">Verified Address</p>
            <p className="text-[#F5EFE2]">
              {details?.formattedAddress || `${place.location}, ${place.district}, West Bengal`}
            </p>
          </div>

          {details?.weekdayDescriptions && details.weekdayDescriptions.length > 0 && (
            <div className="space-y-1.5 border-t border-[#F5EFE2]/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#C6B7E2]">
                <Clock className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Opening Hours</span>
              </div>
              <ul className="space-y-1 text-xs text-[#F5EFE2]/85">
                {details.weekdayDescriptions.map((line) => (
                  <li key={line} className="font-mono-tabular">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#F5EFE2]/10 pt-3">
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
            >
              <span>Navigate / Directions</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {safeWebsiteUri && (
              <a
                href={safeWebsiteUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3.5 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
              >
                <Globe className="h-3.5 w-3.5 text-[#D8FF4B]" aria-hidden="true" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Spatial Metrics Row */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-3.5 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            <Accessibility className="h-4 w-4 shrink-0 text-[#D8FF4B]" aria-hidden="true" />
            <span className="truncate">Accessibility Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F5EFE2] truncate">
            {formatRating(place.metrics.accessibilityRating)}{' '}
            <span className="text-[11px] sm:text-xs text-[#C6B7E2]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            {getAccessibilityLabel(place.metrics.accessibilityRating)}
          </p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-3.5 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            <Building2 className="h-4 w-4 shrink-0 text-[#D8FF4B]" aria-hidden="true" />
            <span className="truncate">Infrastructure Rating</span>
          </div>
          <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F5EFE2] truncate">
            {formatRating(place.metrics.infrastructureRating)}{' '}
            <span className="text-[11px] sm:text-xs text-[#C6B7E2]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#C6B7E2] truncate">Seating, lighting &amp; shelter</p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-3.5 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            <Navigation className="h-4 w-4 shrink-0 text-[#D8FF4B]" aria-hidden="true" />
            <span className="truncate">Navigation Clarity</span>
          </div>
          <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F5EFE2] truncate">
            {formatRating(place.metrics.navigationRating)}{' '}
            <span className="text-[11px] sm:text-xs text-[#C6B7E2]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#C6B7E2] truncate">Wayfinding &amp; legibility</p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-3.5 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            <Volume2 className="h-4 w-4 shrink-0 text-[#D8FF4B]" aria-hidden="true" />
            <span className="truncate">Sensory Comfort</span>
          </div>
          <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F5EFE2] truncate">
            {formatRating(place.metrics.sensoryComfort)}{' '}
            <span className="text-[11px] sm:text-xs text-[#C6B7E2]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#C6B7E2] truncate">Noise, thermal &amp; crowd load</p>
        </div>

        <div className="border border-[#F5EFE2]/12 bg-[#143025] p-3.5 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#C6B7E2] truncate">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#9BE0B8]" aria-hidden="true" />
            <span className="truncate">Safety Perception</span>
          </div>
          <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-semibold text-[#F5EFE2] truncate">
            {formatRating(place.metrics.safetyPerception)}{' '}
            <span className="text-[11px] sm:text-xs text-[#C6B7E2]/60">/ 5.0</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#C6B7E2] truncate">Perceived comfort &amp; visibility</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
              7-Emotion Footprint &amp; Valence Distribution
            </h2>
            <p className="mt-1 text-xs text-[#C6B7E2]">
              How this place resonates across all seven emotional dimensions and overall
              sentiment share.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 items-center">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={emotionDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={72}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {emotionDistribution.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: '#0E231B',
                      borderColor: 'rgba(245, 239, 226, 0.22)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#F5EFE2',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5">
              {emotionDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between border border-[#F5EFE2]/10 bg-[#0E231B] px-4 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2.5 text-[#F5EFE2]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#F5EFE2]">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#F5EFE2]/10 pt-5">
            <h3 className="text-xs font-medium text-[#C6B7E2] uppercase tracking-wider mb-3">
              Emotional Signature Across 7 Categories
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={emotionSpectrumData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                >
                  <CartesianGrid stroke="rgba(198, 183, 226, 0.09)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#C6B7E2', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={96}
                    tick={{ fill: '#F5EFE2', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => `${value}% intensity`}
                    contentStyle={{
                      backgroundColor: '#0E231B',
                      borderColor: 'rgba(245, 239, 226, 0.22)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#F5EFE2',
                    }}
                  />
                  <Bar dataKey="intensity" radius={[0, 3, 3, 0]}>
                    {emotionSpectrumData.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Spatial & Experiential Radar Profile */}
        <div className="lg:col-span-5 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
              Spatial Experience Profile
            </h2>
            <p className="mt-1 text-xs text-[#C6B7E2]">
              Normalized 0–100 profile across physical comfort and wayfinding.
            </p>
          </div>

          <div className="h-72 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(198, 183, 226, 0.22)" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: '#F5EFE2', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: '#C6B7E2', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name={place.name}
                  dataKey="score"
                  stroke="#D8FF4B"
                  fill="#D8FF4B"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(value) => `${value} / 100`}
                  contentStyle={{
                    backgroundColor: '#0E231B',
                    borderColor: 'rgba(245, 239, 226, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE2',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="border border-[#F5EFE2]/10 bg-[#0E231B] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D8FF4B]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Navigation Experience</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C6B7E2]">
              {place.navigationExperienceSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Diurnal Rhythm + Community Feedback */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Diurnal Emotional Rhythm
          </h2>
          <p className="mt-1 text-xs text-[#C6B7E2]">
            How perceived PEI score shifts from morning calm through evening crowds.
          </p>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={place.diurnalPattern}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ethoPeiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D8FF4B" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#D8FF4B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(198, 183, 226, 0.09)" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: '#F5EFE2', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(198, 183, 226, 0.16)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#C6B7E2', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E231B',
                    borderColor: 'rgba(245, 239, 226, 0.22)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5EFE2',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pei"
                  name="PEI Score"
                  stroke="#D8FF4B"
                  strokeWidth={2}
                  fill="url(#ethoPeiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
                Community Feedback Summary
              </h2>
              <button
                type="button"
                onClick={() => onShareForPlace(place.id)}
                className="text-xs font-medium text-[#D8FF4B] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                + Add yours
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#C6B7E2]">
              {place.communityFeedbackSummary}
            </p>

            <div className="mt-5 space-y-3 max-h-80 overflow-y-auto pr-1">
              {place.observations.map((obs) => {
                const badge = getObservationBadgeStyle(obs.sentiment);
                return (
                  <div
                    key={obs.id}
                    className="border border-[#F5EFE2]/10 bg-[#0E231B] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#F5EFE2]">
                        {obs.visitorProfile}{' '}
                        <span className="text-[#C6B7E2] font-normal">
                          · {obs.context}
                        </span>
                      </span>
                      <span className={`font-medium ${badge.textClass}`}>
                        {badge.symbol} {obs.emotion ?? badge.label}
                      </span>
                    </div>
                    <p className="font-editorial italic text-sm leading-relaxed text-[#F5EFE2]/90">
                      &ldquo;{obs.excerpt}&rdquo;
                    </p>
                    <p className="font-mono-tabular text-[11px] text-[#C6B7E2]/70">
                      {obs.isUserSubmitted ? 'Submitted by you' : 'Sample observation'} ·{' '}
                      {obs.timeWindow}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-[#F5EFE2]/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#C6B7E2]">
            <span>
              Feature Schema:{' '}
              <span className="font-mono-tabular text-[#F5EFE2]">
                {mlPreview.schemaVersion}
              </span>
            </span>
            <span className="font-mono-tabular">
              Valence {mlPreview.features.valence} · Arousal {mlPreview.features.arousal}{' '}
              · Friction {mlPreview.features.spatialFriction}
            </span>
          </div>
        </div>
      </div>

      {/* Ethospace Community Reviews (Supabase Backend) */}
      <section className="mt-6 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5EFE2]/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
                Ethospace Community Reviews
              </h2>
              {supabasePlaceId && (
                <span className="font-mono-tabular text-[10px] text-[#D8FF4B] bg-[#0E231B] border border-[#D8FF4B]/35 px-2 py-0.5 rounded">
                  Live Supabase
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#C6B7E2]">
              Direct reflections and ratings from registered Ethospace explorers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {averageCommunityRating != null && (
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#0E231B] px-3 py-1.5 text-xs font-medium text-[#D8FF4B]">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="font-mono-tabular font-semibold text-sm">
                  {averageCommunityRating}
                </span>
                <span className="text-[#C6B7E2]">
                  ({communityReviews.length}{' '}
                  {communityReviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </span>
            )}

            {supabasePlaceId && authUser && !userOwnReview && !showAddForm && (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-1.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Write a Review</span>
              </button>
            )}

            {supabasePlaceId && (
              <button
                type="button"
                onClick={loadCommunityReviews}
                disabled={isLoadingReviews}
                aria-label="Refresh community reviews"
                className="rounded-md border border-[#F5EFE2]/15 p-1.5 text-[#C6B7E2] hover:text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoadingReviews ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {reviewNotice && (
          <div className="rounded-md border border-[#D8FF4B]/40 bg-[#0E231B] p-3 text-xs text-[#D8FF4B]">
            {reviewNotice}
          </div>
        )}

        {reviewsError && (
          <div className="flex items-center justify-between rounded-md border border-[#F09B8C]/40 bg-[#0E231B] p-3 text-xs text-[#F09B8C]">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{reviewsError}</span>
            </span>
            <button
              type="button"
              onClick={loadCommunityReviews}
              className="text-xs font-semibold underline underline-offset-2 hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!supabasePlaceId ? (
          <div className="rounded-md border border-[#F5EFE2]/10 bg-[#0E231B] p-4 text-xs leading-relaxed text-[#C6B7E2]">
            This destination is currently part of the regional West Bengal offline/static atlas.
            Live Supabase community reviews are enabled for catalogued landmarks with database IDs.
            You can still contribute voluntary reflections via{' '}
            <button
              type="button"
              onClick={() => onShareForPlace(place.id)}
              className="font-medium text-[#D8FF4B] underline underline-offset-2"
            >
              Share Your Experience
            </button>
            .
          </div>
        ) : (
          <>
            {/* Add Review Inline Form */}
            {showAddForm && authUser && !userOwnReview && (
              <form
                onSubmit={handleCreateReview}
                className="rounded-md border border-[#D8FF4B]/30 bg-[#0E231B] p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-[#D8FF4B]">
                    Leave Your Community Review
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewComment('');
                    }}
                    className="text-xs text-[#C6B7E2] hover:text-[#F5EFE2]"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs text-[#C6B7E2]">Rating (1 to 5 stars)</span>
                  <div aria-live="polite" className="sr-only">
                    {`Selected rating: ${newRating} out of 5 stars`}
                  </div>
                  <div className="flex items-center gap-1.5" role="group" aria-label="Review rating selector">
                    {[1, 2, 3, 4, 5].map((s) => {
                      const isFilled =
                        newHoverRating > 0 ? s <= newHoverRating : s <= newRating;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setNewRating(s)}
                          onMouseEnter={() => setNewHoverRating(s)}
                          onMouseLeave={() => setNewHoverRating(0)}
                          aria-label={`Rate ${s} stars`}
                          className="p-1 rounded hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              isFilled
                                ? 'fill-[#D8FF4B] text-[#D8FF4B]'
                                : 'fill-transparent text-[#F5EFE2]/25 hover:text-[#F5EFE2]/60'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 font-mono-tabular text-xs text-[#D8FF4B]">
                      {newRating} / 5
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="new-review-comment" className="block text-xs text-[#C6B7E2]">
                    Review Comment (Optional)
                  </label>
                  <textarea
                    id="new-review-comment"
                    rows={3}
                    maxLength={2000}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share specific experiential observations, crowd conditions, or highlights..."
                    className="w-full rounded-md border border-[#F5EFE2]/16 bg-[#143025] px-3 py-2 text-xs text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none"
                  />
                  <div className="flex justify-end text-[10px] text-[#C6B7E2]/60 font-mono-tabular">
                    {newComment.length} / 2000
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="rounded-md border border-[#F5EFE2]/20 px-3 py-1.5 text-xs text-[#F5EFE2] hover:border-[#F5EFE2]/40"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-4 py-1.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-60"
                  >
                    {isSubmittingReview ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Publishing...</span>
                      </>
                    ) : (
                      <span>Publish Review</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {!authUser && (
              <div className="flex items-center justify-between rounded-md border border-[#F5EFE2]/10 bg-[#0E231B] p-3 text-xs text-[#C6B7E2]">
                <span>
                  Sign in with your explorer account to leave or manage verified destination reviews.
                </span>
                <span className="font-mono-tabular text-[10px] text-[#D8FF4B] bg-[#143025] px-2 py-0.5 rounded border border-[#D8FF4B]/30">
                  Guest Mode
                </span>
              </div>
            )}

            {/* Reviews List */}
            {isLoadingReviews && communityReviews.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-xs text-[#C6B7E2] gap-2 font-mono-tabular">
                <Loader2 className="h-4 w-4 animate-spin text-[#D8FF4B]" />
                <span>Loading community reviews...</span>
              </div>
            ) : communityReviews.length === 0 ? (
              <div className="rounded-md border border-[#F5EFE2]/10 bg-[#0E231B] p-6 text-center space-y-2">
                <p className="text-xs text-[#C6B7E2]">
                  No reviews recorded yet for this landmark.
                </p>
                {authUser && !showAddForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddForm(true)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-1.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78]"
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span>Be the first to review</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {communityReviews.map((rev) => {
                  const isOwn = authUser && rev.user_id === authUser.id;
                  const isEditingThis = editingReviewId === rev.id;

                  if (isEditingThis) {
                    return (
                      <form
                        key={rev.id}
                        onSubmit={handleSaveEdit}
                        className="col-span-full rounded-md border border-[#D8FF4B]/40 bg-[#0E231B] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-[#D8FF4B]">
                            Edit Your Review
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingReviewId(null)}
                            className="text-xs text-[#C6B7E2] hover:text-[#F5EFE2]"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-xs text-[#C6B7E2]">Rating</span>
                          <div aria-live="polite" className="sr-only">
                            {`Selected edit rating: ${editRating} out of 5 stars`}
                          </div>
                          <div className="flex items-center gap-1" role="group" aria-label="Edit review rating selector">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setEditRating(s)}
                                onMouseEnter={() => setEditHoverRating(s)}
                                onMouseLeave={() => setEditHoverRating(0)}
                                aria-label={`Rate ${s} stars`}
                                className="p-1 rounded hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    (editHoverRating > 0 ? s <= editHoverRating : s <= editRating)
                                      ? 'fill-[#D8FF4B] text-[#D8FF4B]'
                                      : 'fill-transparent text-[#F5EFE2]/25'
                                  }`}
                                />
                              </button>
                            ))}
                            <span className="ml-2 font-mono-tabular text-xs text-[#D8FF4B]">
                              {editRating} / 5
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label htmlFor={`edit-comment-${rev.id}`} className="block text-xs text-[#C6B7E2]">
                            Comment
                          </label>
                          <textarea
                            id={`edit-comment-${rev.id}`}
                            rows={3}
                            maxLength={2000}
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            className="w-full rounded-md border border-[#F5EFE2]/16 bg-[#143025] px-3 py-2 text-xs text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingReviewId(null)}
                            className="rounded px-3 py-1 text-xs text-[#C6B7E2] hover:text-[#F5EFE2]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isUpdatingReview}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#D8FF4B] px-3.5 py-1 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] disabled:opacity-60"
                          >
                            {isUpdatingReview ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Saving...</span>
                              </>
                            ) : (
                              <span>Save Changes</span>
                            )}
                          </button>
                        </div>
                      </form>
                    );
                  }

                  const createdDate = rev.created_at
                    ? new Date(rev.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : null;
                  const isUpdated =
                    rev.updated_at && rev.created_at && rev.updated_at !== rev.created_at;

                  return (
                    <div
                      key={rev.id}
                      className={`border p-4 space-y-2 rounded-sm ${
                        isOwn
                          ? 'border-[#D8FF4B]/35 bg-[#122A20]'
                          : 'border-[#F5EFE2]/10 bg-[#0E231B]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  s <= rev.rating
                                    ? 'fill-[#D8FF4B] text-[#D8FF4B]'
                                    : 'fill-transparent text-[#F5EFE2]/20'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-mono-tabular font-medium text-[#D8FF4B]">
                            {rev.rating}.0
                          </span>
                          {isOwn && (
                            <span className="font-mono-tabular text-[10px] text-[#0E231B] bg-[#D8FF4B] px-1.5 py-0.5 rounded font-semibold">
                              Your Review
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-[#C6B7E2]">
                          {createdDate && <span>{createdDate}</span>}
                          {isUpdated && <span className="italic">(edited)</span>}
                        </div>
                      </div>

                      {rev.comment ? (
                        <p className="text-xs leading-relaxed text-[#F5EFE2]/90">
                          {rev.comment}
                        </p>
                      ) : (
                        <p className="text-[11px] italic text-[#C6B7E2]/60">
                          No written comment provided.
                        </p>
                      )}

                      {isOwn && (
                        <div className="flex items-center justify-end gap-2 border-t border-[#F5EFE2]/10 pt-2 text-xs">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(rev)}
                            className="inline-flex items-center gap-1 text-[#C6B7E2] hover:text-[#D8FF4B] transition-colors"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            disabled={deletingReviewId === rev.id}
                            className="inline-flex items-center gap-1 text-[#F09B8C] hover:text-white transition-colors disabled:opacity-60"
                          >
                            {deletingReviewId === rev.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Google Maps Visitor Reviews (when available) */}
      {details?.reviews && details.reviews.length > 0 && (
        <section className="mt-6 border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
                Google Maps Visitor Reviews
              </h2>
              <p className="mt-0.5 text-xs text-[#C6B7E2]">
                Live visitor reviews retrieved via Google Places API (New).
              </p>
            </div>
            {details.rating != null && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8FF4B]">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="font-mono-tabular">{details.rating.toFixed(1)}</span>
                {details.userRatingCount != null && (
                  <span className="text-[#C6B7E2]">
                    ({details.userRatingCount.toLocaleString()})
                  </span>
                )}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {details.reviews.map((rev, idx) => {
              const safeAuthorUri = sanitizeExternalUrl(rev.authorUri);
              return (
              <div
                key={`${rev.authorName}-${idx}`}
                className="border border-[#F5EFE2]/10 bg-[#0E231B] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {safeAuthorUri ? (
                    <a
                      href={safeAuthorUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#F5EFE2] hover:text-[#D8FF4B]"
                    >
                      <span>{rev.authorName}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-medium text-[#F5EFE2]">{rev.authorName}</span>
                  )}
                  <div className="flex items-center gap-2 text-[#C6B7E2]">
                    {rev.rating != null && (
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-[#D8FF4B]">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{rev.rating.toFixed(1)}</span>
                      </span>
                    )}
                    {rev.relativeTime && <span>{rev.relativeTime}</span>}
                  </div>
                </div>
                {rev.text && (
                  <p className="text-xs leading-relaxed text-[#F5EFE2]/88">
                    {rev.text}
                  </p>
                )}
              </div>
              );
            })}
          </div>
        </section>
      )}
    </motion.article>
  );
}
