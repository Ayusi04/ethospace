import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Feather, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EMOTION_CATEGORIES } from '../../data/westBengalPlaces';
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
}

export function ShareExperienceSection({
  places,
  presetPlaceId,
  onSubmitExperience,
  onInspectPlace,
}: ShareExperienceSectionProps) {
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    presetPlaceId || places[0]?.id || ''
  );
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionCategory>('Peaceful');
  const [reflection, setReflection] = useState('');
  const [submittedPlaceId, setSubmittedPlaceId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedPlace = places.find((p) => p.id === selectedPlaceId) ?? places[0];
  const selectedEmotionMeta =
    EMOTION_CATEGORIES.find((e) => e.id === selectedEmotion) ?? EMOTION_CATEGORIES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPlaceId) {
      setErrorMessage('Please choose a location before submitting.');
      return;
    }
    setErrorMessage(null);
    onSubmitExperience({
      placeId: selectedPlaceId,
      emotion: selectedEmotion,
      reflection,
    });
    setSubmittedPlaceId(selectedPlaceId);
    setReflection('');
  };

  return (
    <section className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Editorial Context */}
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium tracking-widest text-[#FF6B6B] uppercase">
            Participatory Emotional Atlas
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#F5EFE6] sm:text-4xl text-balance">
            Share Your Experience
          </h2>
          <p className="font-editorial text-lg italic leading-relaxed text-[#F5EFE6]/90">
            &ldquo;A place becomes known only through the feelings left behind by people
            who moved through it.&rdquo;
          </p>
          <p className="text-sm leading-relaxed text-[#B8B2D8]">
            Contribute a voluntary emotional impression to any West Bengal location in the
            atlas. Your reflection immediately updates the place&apos;s emotional
            distribution and community ledger in your browser.
          </p>

          <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-4 space-y-2 text-xs text-[#B8B2D8]">
            <div className="flex items-center gap-2 font-medium text-[#5CE1E6]">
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
              className="border border-[#5CE1E6]/40 bg-[#10172B] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-3 text-[#5CE1E6]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#F5EFE6]">
                  Reflection Added to the Atlas
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#B8B2D8]">
                Your <span className="font-semibold text-[#F5EFE6]">{selectedEmotion}</span>{' '}
                impression has been recorded for{' '}
                <span className="font-semibold text-[#F5EFE6]">
                  {places.find((p) => p.id === submittedPlaceId)?.name}
                </span>
                . Emotion weights and community logs have been updated.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onInspectPlace(submittedPlaceId)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#5CE1E6] px-4 py-2.5 text-xs font-semibold text-[#090D1A] hover:bg-[#7ae9ed] transition-colors"
                >
                  <span>View Updated Place Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedPlaceId(null)}
                  className="rounded-md border border-[#F5EFE6]/20 px-4 py-2.5 text-xs font-medium text-[#F5EFE6] hover:border-[#F5EFE6]/45 transition-colors"
                >
                  Share Another Reflection
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#F5EFE6]/15 bg-[#10172B] p-6 sm:p-8 space-y-6"
            >
              {/* 1. Location Selector */}
              <div className="space-y-2">
                <label
                  htmlFor="share-location-select"
                  className="block text-xs font-medium tracking-wider text-[#B8B2D8] uppercase"
                >
                  1. Select a Location
                </label>
                <select
                  id="share-location-select"
                  value={selectedPlaceId}
                  onChange={(e) => setSelectedPlaceId(e.target.value)}
                  className="w-full rounded-md border border-[#F5EFE6]/20 bg-[#090D1A] px-3.5 py-3 text-sm text-[#F5EFE6] focus:border-[#5CE1E6] focus:outline-none focus:ring-2 focus:ring-[#5CE1E6]/25"
                >
                  {places.map((place) => (
                    <option key={place.id} value={place.id} className="bg-[#10172B]">
                      {place.name} — {place.city} ({place.category})
                    </option>
                  ))}
                </select>
                {selectedPlace && (
                  <p className="text-xs text-[#B8B2D8]/85">
                    Current primary resonance:{' '}
                    <span className="text-[#F5EFE6] font-medium">
                      {selectedPlace.primaryEmotion}
                    </span>{' '}
                    · {selectedPlace.location}
                  </p>
                )}
              </div>

              {/* 2. Choose an Emotion */}
              <div className="space-y-2.5">
                <span className="block text-xs font-medium tracking-wider text-[#B8B2D8] uppercase">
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
                        className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] ${
                          active
                            ? 'border-[#F5EFE6]/70 bg-[#151E36]'
                            : 'border-[#F5EFE6]/12 bg-[#090D1A] hover:border-[#F5EFE6]/30'
                        }`}
                      >
                        <span
                          className="text-base leading-none"
                          style={{ color: emo.hex }}
                          aria-hidden="true"
                        >
                          {emo.glyph}
                        </span>
                        <span className="text-xs font-semibold text-[#F5EFE6]">
                          {emo.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#B8B2D8]">
                  <span style={{ color: selectedEmotionMeta.hex }} aria-hidden="true">
                    {selectedEmotionMeta.glyph}{' '}
                  </span>
                  {selectedEmotionMeta.description}
                </p>
              </div>

              {/* 3. Optional Personal Experience */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="share-reflection-input"
                    className="block text-xs font-medium tracking-wider text-[#B8B2D8] uppercase"
                  >
                    3. Personal Experience (Optional)
                  </label>
                  <span className="font-mono-tabular text-[11px] text-[#B8B2D8]/70">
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
                  className="w-full rounded-md border border-[#F5EFE6]/20 bg-[#090D1A] px-3.5 py-3 text-sm text-[#F5EFE6] placeholder:text-[#B8B2D8]/50 focus:border-[#5CE1E6] focus:outline-none focus:ring-2 focus:ring-[#5CE1E6]/25"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-[#FF6B6B]" role="alert">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5EFE6]/10 pt-5">
                <span className="text-xs text-[#B8B2D8]">
                  Saved locally · Voluntary &amp; anonymous
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#FF6B6B] px-5 py-2.5 text-sm font-semibold text-[#090D1A] hover:bg-[#ff8585] transition-colors"
                >
                  <Feather className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Contribution</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
