import { Bookmark, Compass, Stamp } from 'lucide-react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { DigitalPassportStamp } from '../common/DigitalPassportStamp';
import { HiddenCornerCard } from './HiddenCornerCard';

interface MyHiddenPlacesViewProps {
  savedCorners: HiddenCornerPlace[];
  onToggleSave: (placeId: string) => void;
  onOpenDetail: (placeId: string) => void;
  onBrowseCorners: () => void;
}

const STAMP_VARIANTS: ('butter' | 'coral' | 'peach' | 'lavender')[] = [
  'butter',
  'coral',
  'peach',
  'lavender',
];

export function MyHiddenPlacesView({
  savedCorners,
  onToggleSave,
  onOpenDetail,
  onBrowseCorners,
}: MyHiddenPlacesViewProps) {
  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FBF7F0]/12 pb-4">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#F7D97E] uppercase">
            Personal Atlas &amp; Digital Stamps
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7F0]">
            My Hidden Places
          </h2>
        </div>
        <span className="font-mono-tabular text-xs text-[#C7B8E8]">
          {savedCorners.length} stamped corners
        </span>
      </div>

      {savedCorners.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#FBF7F0]/12 bg-[#1D162B] px-6 py-16 text-center">
          <Bookmark className="h-9 w-9 text-[#C7B8E8]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-[#FBF7F0]">
            Your atlas is waiting for its first stamp
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#C7B8E8]">
            Save cafés, bakeries, or quiet reading spots from the map or discovery grid to
            collect custom digital passport stamps in your personal atlas.
          </p>
          <button
            type="button"
            onClick={onBrowseCorners}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#F7D97E] px-4 py-2 text-xs font-semibold text-[#130E1E] hover:bg-[#fae29c] transition-colors"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Hidden Corners</span>
          </button>
        </div>
      ) : (
        <>
          {/* Personal Passport Stamp Ledger */}
          <div className="border border-[#FBF7F0]/12 bg-[#1D162B] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FBF7F0]/10 pb-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F6AE8D] uppercase">
                <Stamp className="h-4 w-4" aria-hidden="true" />
                <span>Digital Passport Stamps</span>
              </p>
              <span className="font-mono-tabular text-[11px] text-[#C7B8E8]">
                Click any stamp to open its corner story
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-5">
              {savedCorners.map((place, idx) => (
                <button
                  key={`stamp-${place.id}`}
                  type="button"
                  onClick={() => onOpenDetail(place.id)}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D97E] rounded-full"
                >
                  <DigitalPassportStamp
                    title={place.name}
                    city={place.city}
                    category={place.placeKind}
                    dateLabel={place.neighbourhood}
                    variant={STAMP_VARIANTS[idx % STAMP_VARIANTS.length]}
                    index={idx}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {savedCorners.map((place, idx) => (
              <HiddenCornerCard
                key={place.id}
                place={place}
                isSaved={true}
                index={idx}
                onToggleSave={onToggleSave}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
