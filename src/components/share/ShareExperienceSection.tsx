import { User as SupabaseUser } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Feather,
  Loader2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
import {
  createReview,
  resolveSupabasePlaceUuid,
} from '../../services/supabaseService';
import {
  EmotionCategory,
  ExperienceSubmissionInput,
  PlaceRecord,
} from '../../types/place';

interface ShareExperienceSectionProps {
  places: PlaceRecord[];
  presetPlaceId: string;
  onSubmitExperience: (input: ExperienceSubmissionInput) => void;
  onInspectPlace: (placeId: string) => void;
  authUser?: SupabaseUser | null;
}

export function ShareExperienceSection({
  places,
  presetPlaceId,
  onSubmitExperience,
  onInspectPlace,
  authUser,
}: ShareExperienceSectionProps) {
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    presetPlaceId || places[0]?.id || ''
  );
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionCategory>('Peaceful');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reflection, setReflection] = useState('');
  const [submittedPlaceId, setSubmittedPlaceId] = useState<string | null>(null);
  const [submittedMeta, setSubmittedMeta] = useState<{
    rating: number;
    wasSynced: boolean;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedPlace = places.find((p) => p.id === selectedPlaceId) ?? places[0];
  const selectedEmotionMeta =
    EMOTION_CATEGORIES.find((e) => e.id === selectedEmotion) ?? EMOTION_CATEGORIES[0];
  const isSupabaseEligible = Boolean(
    selectedPlace && resolveSupabasePlaceUuid(selectedPlace)
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPlaceId) {
      setErrorMessage('Please choose a location before submitting.');
      return;
    }
    setErrorMessage(null);
    setReviewFeedback(null);

    // 1. Always record the voluntary emotional impression locally for the atlas
    onSubmitExperience({
      placeId: selectedPlaceId,
      emotion: selectedEmotion,
      reflection,
    });

    let wasSynced = false;
    const supabaseUuid = resolveSupabasePlaceUuid(selectedPlace);

    // 2. If authenticated and destination has a valid Supabase UUID, sync to public.reviews
    if (authUser && supabaseUuid) {
      setIsSubmitting(true);
      try {
        const res = await createReview(supabaseUuid, rating, reflection);
        if (res.error) {
          if (res.isDuplicate) {
            setReviewFeedback({
              type: 'info',
              message:
                'Reflection saved to atlas. Note: You already had a review for this destination in the community ledger.',
            });
          } else {
            setReviewFeedback({
              type: 'error',
              message: `Saved to atlas. Community review notice: ${res.error}`,
            });
          }
        } else {
          wasSynced = true;
          setReviewFeedback({
            type: 'success',
            message: 'Your review was published to the live community ledger!',
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setReviewFeedback({
          type: 'error',
          message: `Saved to atlas. Note: ${msg}`,
        });
      } finally {
        setIsSubmitting(false);
      }
    }

    setSubmittedMeta({ rating, wasSynced });
    setSubmittedPlaceId(selectedPlaceId);
    setReflection('');
  };

  return (
    <section className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Editorial Context */}
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            Participatory Emotional Atlas
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#F5EFE2] sm:text-4xl text-balance">
            Share Your Experience
          </h2>
          <p className="font-editorial text-lg italic leading-relaxed text-[#F5EFE2]/90">
            &ldquo;A place becomes known only through the feelings left behind by people
            who moved through it.&rdquo;
          </p>
          <p className="text-sm leading-relaxed text-[#C6B7E2]">
            Contribute a voluntary emotional impression to any West Bengal location in the
            atlas. Your reflection immediately updates the place&apos;s emotional
            distribution and community ledger in your browser.
          </p>

          <div className="border border-[#F5EFE2]/12 bg-[#143025] p-4 space-y-2 text-xs text-[#C6B7E2]">
            <div className="flex items-center gap-2 font-medium text-[#D8FF4B]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Voluntary &amp; Privacy-Conscious</span>
            </div>
            <p className="leading-relaxed">
              No account, email, location tracking, or personal identifiers are collected.
              Entries are stored locally in your browser so you can preview how
              community contributions shape the atlas.
            </p>
          </div>
        </div>

        {/* Right Voluntary Contribution Form */}
        <div className="lg:col-span-7">
          {submittedPlaceId ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-[#D8FF4B]/40 bg-[#143025] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-3 text-[#D8FF4B]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#F5EFE2]">
                  Reflection Added to the Atlas
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#C6B7E2]">
                Your <span className="font-semibold text-[#F5EFE2]">{selectedEmotion}</span>{' '}
                impression{' '}
                {submittedMeta?.rating && (
                  <>
                    and{' '}
                    <span className="font-semibold text-[#D8FF4B]">
                      {submittedMeta.rating}-star rating
                    </span>{' '}
                  </>
                )}
                have been recorded for{' '}
                <span className="font-semibold text-[#F5EFE2]">
                  {places.find((p) => p.id === submittedPlaceId)?.name}
                </span>
                . Emotion weights and community logs have been updated.
              </p>

              {reviewFeedback && (
                <div
                  className={`rounded-md p-3 text-xs leading-relaxed ${
                    reviewFeedback.type === 'success'
                      ? 'border border-[#D8FF4B]/40 bg-[#0E231B] text-[#D8FF4B]'
                      : reviewFeedback.type === 'info'
                      ? 'border border-[#C6B7E2]/30 bg-[#0E231B] text-[#C6B7E2]'
                      : 'border border-[#F09B8C]/40 bg-[#0E231B] text-[#F09B8C]'
                  }`}
                >
                  {reviewFeedback.message}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onInspectPlace(submittedPlaceId)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2.5 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View Updated Place Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedPlaceId(null);
                    setSubmittedMeta(null);
                    setReviewFeedback(null);
                  }}
                  className="rounded-md border border-[#F5EFE2]/20 px-4 py-2.5 text-xs font-medium text-[#F5EFE2] hover:border-[#F5EFE2]/45 transition-colors whitespace-nowrap shrink-0"
                >
                  Share Another Reflection
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#F5EFE2]/15 bg-[#143025] p-6 sm:p-8 space-y-6"
            >
              {/* 1. Location Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="share-location-select"
                    className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
                  >
                    1. Select a Location
                  </label>
                  {isSupabaseEligible && (
                    <span className="font-mono-tabular text-[10px] text-[#D8FF4B] bg-[#0E231B] border border-[#D8FF4B]/30 px-2 py-0.5 rounded">
                      Live Database Landmark
                    </span>
                  )}
                </div>
                <select
                  id="share-location-select"
                  value={selectedPlaceId}
                  onChange={(e) => setSelectedPlaceId(e.target.value)}
                  className="w-full rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3.5 py-3 text-sm text-[#F5EFE2] focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
                >
                  {places.map((place) => (
                    <option key={place.id} value={place.id} className="bg-[#143025]">
                      {place.name} — {place.city} ({place.category})
                    </option>
                  ))}
                </select>
                {selectedPlace && (
                  <p className="text-xs text-[#C6B7E2]/85">
                    Current primary resonance:{' '}
                    <span className="text-[#F5EFE2] font-medium">
                      {selectedPlace.primaryEmotion}
                    </span>{' '}
                    · {selectedPlace.location}
                  </p>
                )}
              </div>

              {/* 2. Choose an Emotion */}
              <div className="space-y-2.5">
                <span className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase">
                  2. How did this place make you feel?
                </span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {EMOTION_CATEGORIES.map((emo) => {
                    const active = selectedEmotion === emo.id;
                    return (
                      <button
                        key={emo.id}
                        type="button"
                        onClick={() => setSelectedEmotion(emo.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
                          active
                            ? 'border-[#F5EFE2]/70 bg-[#1B3D30]'
                            : 'border-[#F5EFE2]/12 bg-[#0E231B] hover:border-[#F5EFE2]/30'
                        }`}
                      >
                        <span
                          className="text-base leading-none"
                          style={{ color: emo.hex }}
                          aria-hidden="true"
                        >
                          {emo.glyph}
                        </span>
                        <span className="text-xs font-semibold text-[#F5EFE2]">
                          {emo.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#C6B7E2]">
                  <span style={{ color: selectedEmotionMeta.hex }} aria-hidden="true">
                    {selectedEmotionMeta.glyph}{' '}
                  </span>
                  {selectedEmotionMeta.description}
                </p>
              </div>

              {/* 3. Star Rating Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase">
                    3. Experience Rating
                  </span>
                  <span className="font-mono-tabular text-xs text-[#D8FF4B]">
                    {rating} out of 5 stars
                  </span>
                </div>
                <div aria-live="polite" className="sr-only">
                  {`Current rating set to ${rating} out of 5 stars`}
                </div>
                <div className="flex items-center gap-2" role="group" aria-label="Experience rating selector">
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled =
                      hoverRating > 0 ? starValue <= hoverRating : starValue <= rating;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${starValue} of 5 stars`}
                        className="rounded p-1.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]"
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            isFilled
                              ? 'fill-[#D8FF4B] text-[#D8FF4B]'
                              : 'fill-transparent text-[#F5EFE2]/30 hover:text-[#F5EFE2]/60'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs text-[#C6B7E2]">
                    {rating === 1 && 'Challenging'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Pleasant'}
                    {rating === 4 && 'Memorable'}
                    {rating === 5 && 'Extraordinary'}
                  </span>
                </div>
              </div>

              {/* 4. Optional Personal Experience */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="share-reflection-input"
                    className="block text-xs font-medium tracking-wider text-[#C6B7E2] uppercase"
                  >
                    4. Personal Experience (Optional)
                  </label>
                  <span className="font-mono-tabular text-[11px] text-[#C6B7E2]/70">
                    {reflection.length} / 280
                  </span>
                </div>
                <textarea
                  id="share-reflection-input"
                  rows={4}
                  maxLength={280}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Describe the atmosphere, light, sound, or memory that shaped how this place felt..."
                  className="w-full rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-3.5 py-3 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/50 focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-[#F09B8C]" role="alert">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5EFE2]/10 pt-5">
                <span className="text-xs text-[#C6B7E2]">
                  {authUser && isSupabaseEligible
                    ? '✓ Signed in · Saves to browser atlas & live database'
                    : authUser
                    ? 'Saved locally to browser atlas (local landmark entry)'
                    : 'Saved locally · Sign in to sync live community reviews'}
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-md bg-[#D8FF4B] px-5 py-2.5 text-sm font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Feather className="h-4 w-4" aria-hidden="true" />
                      <span>Submit Contribution</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
