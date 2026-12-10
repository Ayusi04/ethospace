import { Compass, MapPin } from 'lucide-react';
import { ActiveSection, ObservatoryAggregateSummary } from '../../types/place';
import { formatCount } from '../../utils/formatters';

interface ObservatoryHeroProps {
  summary: ObservatoryAggregateSummary;
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
}

export function ObservatoryHero({
  summary,
  activeSection,
  onSelectSection,
}: ObservatoryHeroProps) {
  return (
    <section className="border-b border-slate-800/80 bg-[#07090E] observatory-grid">
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium tracking-wider text-sky-400 uppercase">
              Ethospace Emotional Observatory · West Bengal Prototype
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15] text-balance">
              Emotion of a Place
            </h1>
            <p className="text-base leading-relaxed text-slate-300 max-w-xl">
              Every place has a physical identity, but its emotional identity is
              created by the people who experience it.
            </p>
          </div>

          {/* Section Switcher */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('explore')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                activeSection === 'explore'
                  ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  : 'border border-slate-700/80 bg-[#111622] text-slate-200 hover:border-slate-600'
              }`}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Places</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('map')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                activeSection === 'map'
                  ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  : 'border border-slate-700/80 bg-[#111622] text-slate-200 hover:border-slate-600'
              }`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Experience Map</span>
            </button>
          </div>
        </div>

        {/* Demonstration Dataset Notice + Aggregate Telemetry Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-7 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800/80 bg-[#0E131E] px-5 py-4">
            <p className="text-xs text-slate-400">Sample Locations</p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-100">
              {summary.totalPlaces}
            </p>
            <p className="mt-1 text-xs text-slate-400">Across 5 spatial categories</p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0E131E] px-5 py-4">
            <p className="text-xs text-slate-400">Shared Experiences (Demo)</p>
            <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-100">
              {formatCount(summary.totalExperiences)}
            </p>
            <p className="mt-1 text-xs text-slate-400">Simulated community entries</p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0E131E] px-5 py-4">
            <p className="text-xs text-slate-400">Mean Place Experience Index</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <p className="font-mono-tabular text-2xl font-semibold text-teal-300">
                {summary.averagePei}
              </p>
              <span className="font-mono-tabular text-xs text-slate-400">/ 100</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Illustrative baseline score</p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0E131E] px-5 py-4">
            <p className="text-xs text-slate-400">Demonstration Data Notice</p>
            <p className="mt-1.5 text-sm font-medium text-amber-300">
              Prototype Sample Dataset
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Scores are simulated examples, not live real-world measurements.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
