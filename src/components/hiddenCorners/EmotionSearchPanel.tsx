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
    <div className="border border-[#F5EFE6]/12 bg-[#10172B] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#5CE1E6] uppercase">
            Emotion-Based Search
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-[#F5EFE6]">
            Describe the atmosphere you are looking for
          </h3>
        </div>
        <span className="font-mono-tabular text-xs text-[#B8B2D8]">
          {matchCount} matching corners
        </span>
      </div>

      <div className="relative">
        <Sparkles
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF6B6B]"
          aria-hidden="true"
        />
        <input
          type="text"
          value={emotionQuery}
          onChange={(e) => onEmotionQueryChange(e.target.value)}
          placeholder="Describe a feeling or scene — e.g. 'Somewhere peaceful and cozy' or 'A quiet place to read'..."
          aria-label="Describe the café atmosphere you are looking for"
          className="w-full rounded-md border border-[#F5EFE6]/18 bg-[#090D1A] py-3 pl-10 pr-9 text-sm text-[#F5EFE6] placeholder:text-[#B8B2D8]/55 focus:border-[#5CE1E6] focus:outline-none focus:ring-2 focus:ring-[#5CE1E6]/25"
        />
        {emotionQuery && (
          <button
            type="button"
            onClick={() => onEmotionQueryChange('')}
            aria-label="Clear atmosphere search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B8B2D8] hover:text-[#F5EFE6]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#B8B2D8]">Try:</span>
        {EMOTION_SEARCH_EXAMPLES.map((prompt) => {
          const active = emotionQuery.trim().toLowerCase() === prompt.toLowerCase();
          return (
            <button
              key={prompt}
              type="button"
              onClick={() => onEmotionQueryChange(active ? '' : prompt)}
              className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#5CE1E6]/60 bg-[#5CE1E6]/15 text-[#5CE1E6]'
                  : 'border-[#F5EFE6]/12 bg-[#090D1A] text-[#B8B2D8] hover:border-[#F5EFE6]/30 hover:text-[#F5EFE6]'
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
