import { Sparkles, X } from 'lucide-react';
import { EMOTION_SEARCH_EXAMPLES } from '../../data/hiddenCornersData';

interface EmotionSearchPanelProps {
  emotionQuery: string;
  onEmotionQueryChange: (val: string) => void;
  matchCount: number;
}

export function EmotionSearchPanel({
  emotionQuery,
  onEmotionQueryChange,
  matchCount,
}: EmotionSearchPanelProps) {
  return (
    <div className="border border-[#F5EFE2]/12 bg-[#143025] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#D8FF4B] uppercase">
            Emotion-Based Search
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-[#F5EFE2]">
            Describe the atmosphere you are looking for
          </h3>
        </div>
        <span className="font-mono-tabular text-xs text-[#C6B7E2]">
          {matchCount} matching corners
        </span>
      </div>

      <div className="relative">
        <Sparkles
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D8FF4B]"
          aria-hidden="true"
        />
        <input
          type="text"
          value={emotionQuery}
          onChange={(e) => onEmotionQueryChange(e.target.value)}
          placeholder="Describe a feeling or scene — e.g. 'Somewhere peaceful and cozy' or 'A quiet place to read'..."
          aria-label="Describe the café atmosphere you are looking for"
          className="w-full rounded-md border border-[#F5EFE2]/18 bg-[#0E231B] py-3 pl-10 pr-9 text-sm text-[#F5EFE2] placeholder:text-[#C6B7E2]/55 focus:border-[#D8FF4B] focus:outline-none focus:ring-2 focus:ring-[#D8FF4B]/25"
        />
        {emotionQuery && (
          <button
            type="button"
            onClick={() => onEmotionQueryChange('')}
            aria-label="Clear atmosphere search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C6B7E2] hover:text-[#F5EFE2]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#C6B7E2]">Try:</span>
        {EMOTION_SEARCH_EXAMPLES.map((prompt) => {
          const active = emotionQuery.trim().toLowerCase() === prompt.toLowerCase();
          return (
            <button
              key={prompt}
              type="button"
              onClick={() => onEmotionQueryChange(active ? '' : prompt)}
              className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#D8FF4B]/65 bg-[#D8FF4B]/15 text-[#D8FF4B]'
                  : 'border-[#F5EFE2]/12 bg-[#0E231B] text-[#C6B7E2] hover:border-[#F5EFE2]/30 hover:text-[#F5EFE2]'
              }`}
            >
              &ldquo;{prompt}&rdquo;
            </button>
          );
        })}
      </div>
    </div>
  );
}
