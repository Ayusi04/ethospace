import { Bookmark, Compass } from 'lucide-react';
import { HiddenCornerPlace } from '../../types/hiddenCorners';
import { HiddenCornerCard } from './HiddenCornerCard';

interface MyHiddenPlacesViewProps {
  savedCorners: HiddenCornerPlace[];
  onToggleSave: (placeId: string) => void;
  onOpenDetail: (placeId: string) => void;
  onBrowseCorners: () => void;
}

export function MyHiddenPlacesView({
  savedCorners,
  onToggleSave,
  onOpenDetail,
  onBrowseCorners,
}: MyHiddenPlacesViewProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5EFE6]/10 pb-4">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#5CE1E6] uppercase">
            Personal Collection
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE6]">
            My Hidden Places
          </h2>
        </div>
        <span className="font-mono-tabular text-xs text-[#B8B2D8]">
          {savedCorners.length} saved locally
        </span>
      </div>

      {savedCorners.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#F5EFE6]/12 bg-[#10172B] px-6 py-16 text-center">
          <Bookmark className="h-9 w-9 text-[#B8B2D8]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-medium text-[#F5EFE6]">
            Your collection is empty
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#B8B2D8]">
            Save cafés, bakeries, or quiet reading spots from the map or discovery grid to
            keep your personal atlas of secret corners.
          </p>
          <button
            type="button"
            onClick={onBrowseCorners}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#5CE1E6] px-4 py-2 text-xs font-semibold text-[#090D1A] hover:bg-[#7ae9ed] transition-colors"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Hidden Corners</span>
          </button>
        </div>
      ) : (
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
      )}
    </section>
  );
}
