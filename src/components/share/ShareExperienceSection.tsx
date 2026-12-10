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
          <p className="text-xs font-medium tracking-widest text-[#FF6B5A] uppercase">
            Participatory Emotional Atlas
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#FBF7F0] sm:text-4xl text-balance">
            Share Your Experience
          </h2>
          <p className="font-editorial text-lg italic leading-relaxed text-[#FBF7F0]/90">
            &ldquo;A place becomes known only through the feelings left behind by people
            who moved through it.&rdquo;
          </p>
          <p className="text-sm leading-relaxed text-[#C7B8E8]">
            Contribute a voluntary emotional impression to any West Bengal location in the
            atlas. Your reflection immediately updates the place&apos;s emotional
            distribution and community ledger in your browser.
          </p>

          <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-4 space-y-2 text-xs text-[#C7B8E8]">
            <div className="flex items-center gap-2 font-medium text-[#F7D97E]">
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
              className="border border-[#F7D97E]/40 bg-[#1D162B] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-3 text-[#F7D97E]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#FBF7F0]">
                  Reflection Added to the Atlas
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#C7B8E8]">
                Your <span className="font-semibold text-[#FBF7F0]">{selectedEmotion}</span>{' '}
                impression has been recorded for{' '}
                <span className="font-semibold text-[#FBF7F0]">
                  {places.find((p) => p.id === submittedPlaceId)?.name}
                </span>
                . Emotion weights and community logs have been updated.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onInspectPlace(submittedPlaceId)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#F7D97E] px-4 py-2.5 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View Updated Place Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedPlaceId(null)}
                  className="rounded-md border border-[#FBF7F0]/20 px-4 py-2.5 text-xs font-medium text-[#FBF7F0] hover:border-[#FBF7F0]/45 transition-colors whitespace-nowrap shrink-0"
                >
                  Share Another Reflection
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#FBF7F0]/15 bg-[#1D162B] p-6 sm:p-8 space-y-6"
            >
              {/* 1. Location Selector */}
              <div className="space-y-2">
                <label
                  htmlFor="share-location-select"
                  className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
                >
                  1. Select a Location
                </label>
                <select
                  id="share-location-select"
                  value={selectedPlaceId}
                  onChange={(e) => setSelectedPlaceId(e.target.value)}
                  className="w-full rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3.5 py-3 text-sm text-[#FBF7F0] focus:border-[#F7D97E] focus:outline-none focus:ring-2 focus:ring-[#F7D97E]/25"
                >
                  {places.map((place) => (
                    <option key={place.id} value={place.id} className="bg-[#1D162B]">
                      {place.name} — {place.city} ({place.category})
                    </option>
                  ))}
                </select>
                {selectedPlace && (
                  <p className="text-xs text-[#C7B8E8]/85">
                    Current primary resonance:{' '}
                    <span className="text-[#FBF7F0] font-medium">
                      {selectedPlace.primaryEmotion}
                    </span>{' '}
                    · {selectedPlace.location}
                  </p>
                )}
              </div>

              {/* 2. Choose an Emotion */}
              <div className="space-y-2.5">
                <span className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase">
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
                        className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] ${
                          active
                            ? 'border-[#FBF7F0]/70 bg-[#261E3A]'
                            : 'border-[#FBF7F0]/12 bg-[#130E1E] hover:border-[#FBF7F0]/30'
                        }`}
                      >
                        <span
                          className="text-base leading-none"
                          style={{ color: emo.hex }}
                          aria-hidden="true"
                        >
                          {emo.glyph}
                        </span>
                        <span className="text-xs font-semibold text-[#FBF7F0]">
                          {emo.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#C7B8E8]">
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
                    className="block text-xs font-medium tracking-wider text-[#C7B8E8] uppercase"
                  >
                    3. Personal Experience (Optional)
                  </label>
                  <span className="font-mono-tabular text-[11px] text-[#C7B8E8]/70">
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
                  className="w-full rounded-md border border-[#FBF7F0]/20 bg-[#130E1E] px-3.5 py-3 text-sm text-[#FBF7F0] placeholder:text-[#C7B8E8]/50 focus:border-[#F7D97E] focus:outline-none focus:ring-2 focus:ring-[#F7D97E]/25"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-[#FF6B5A]" role="alert">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#FBF7F0]/10 pt-5">
                <span className="text-xs text-[#C7B8E8]">
                  Saved locally · Voluntary &amp; anonymous
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#FF6B5A] px-5 py-2.5 text-sm font-semibold text-[#130E1E] hover:bg-[#ff8374] transition-colors whitespace-nowrap shrink-0"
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
