import { ActiveSection } from '../../types/place';

interface TopNavProps {
  activeSection: ActiveSection;
  hasActiveDetail: boolean;
  onNavigate: (section: ActiveSection) => void;
  onScrollToPatterns: () => void;
  onOpenMethodology: () => void;
}

export function TopNav({
  activeSection,
  hasActiveDetail,
  onNavigate,
  onScrollToPatterns,
  onOpenMethodology,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07090E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="font-display flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 text-sky-400 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <circle cx="12" cy="12" r="9" className="opacity-45" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
          </svg>
          <span>Ethospace</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm ${
              activeSection === 'explore' && !hasActiveDetail
                ? 'text-sky-300'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Explore Places
            {activeSection === 'explore' && !hasActiveDetail && (
              <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-sky-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm ${
              activeSection === 'map' && !hasActiveDetail
                ? 'text-sky-300'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Experience Map
            {activeSection === 'map' && !hasActiveDetail && (
              <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-sky-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onScrollToPatterns}
            className="hidden sm:inline-block py-1 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
          >
            Emotional Patterns
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenMethodology}
            className="rounded-lg border border-slate-700/80 bg-[#111622] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Methodology
          </button>
        </div>
      </div>
    </header>
  );
}
