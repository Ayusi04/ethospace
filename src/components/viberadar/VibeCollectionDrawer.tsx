import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, ExternalLink, Stamp, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { SavedRadarPlace } from '../../types/vibeRadar';
import { sanitizeExternalUrl } from '../../utils/security';
import { DigitalPassportStamp } from '../common/DigitalPassportStamp';
import { PlacePhoto } from '../common/PlacePhoto';

interface VibeCollectionDrawerProps {
  isOpen: boolean;
  collection: SavedRadarPlace[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

const STAMP_VARIANTS: ('butter' | 'coral' | 'peach' | 'lavender')[] = [
  'butter',
  'coral',
  'peach',
  'lavender',
];

export function VibeCollectionDrawer({
  isOpen,
  collection,
  onClose,
  onRemove,
}: VibeCollectionDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0E231B]/82 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vibe-collection-title"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-[#F5EFE2]/15 bg-[#143025]"
          >
            <div className="flex items-center justify-between border-b border-[#F5EFE2]/12 px-5 py-4">
              <div>
                <p className="text-[11px] font-medium tracking-widest text-[#D8FF4B] uppercase">
                  Personal Atlas &amp; Stamps
                </p>
                <h2
                  id="vibe-collection-title"
                  className="font-display text-xl font-semibold text-[#F5EFE2]"
                >
                  My Collection ({collection.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close My Collection"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md border border-[#F5EFE2]/15 text-[#C6B7E2] hover:text-[#F5EFE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {collection.length > 0 && (
                <div className="border border-[#F5EFE2]/12 bg-[#0E231B] p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C6B7E2] uppercase tracking-wider">
                    <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Collected Passport Stamps</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {collection.map((item, idx) => {
                      const meta = RADAR_CATEGORY_META[item.category];
                      return (
                        <DigitalPassportStamp
                          key={`drawer-stamp-${item.id}`}
                          compact
                          title={item.name}
                          city={item.name}
                          category={item.category}
                          dateLabel={item.savedAt}
                          glyph={meta.glyph}
                          variant={STAMP_VARIANTS[idx % STAMP_VARIANTS.length]}
                          index={idx}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {collection.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-[#F5EFE2]/10 bg-[#0E231B] px-6 py-12 text-center">
                  <Bookmark className="h-8 w-8 text-[#C6B7E2]" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-medium text-[#F5EFE2]">
                    Your collection is empty
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#C6B7E2]">
                    Bookmark cafés, bookstores, gardens, or galleries from VibeRadar to
                    collect digital stamps in this browser.
                  </p>
                </div>
              ) : (
                collection.map((item) => {
                  const meta = RADAR_CATEGORY_META[item.category];
                  return (
                    <div
                      key={item.id}
                      className="border border-[#F5EFE2]/12 bg-[#0E231B] overflow-hidden"
                    >
                      <div className="flex gap-3 p-3.5">
                        <PlacePhoto
                          placeKey={item.id}
                          name={item.name}
                          city={item.city}
                          address={item.address}
                          coordinates={item.coordinates}
                          googlePlaceId={item.googlePlaceId}
                          categoryHint={item.category}
                          showAttribution={false}
                          alt={item.name}
                          className="h-20 w-20 shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[11px] text-[#D8FF4B]">
                            {meta.glyph} {item.category} · Saved {item.savedAt}
                          </p>
                          <h3 className="font-display text-sm font-semibold text-[#F5EFE2] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#C6B7E2] line-clamp-1">
                            {item.address}
                          </p>
                          <div className="flex items-center justify-between pt-1.5">
                            <a
                              href={
                                sanitizeExternalUrl(item.googleMapsUri) ??
                                `https://www.openstreetmap.org/directions?to=${item.coordinates.lat}%2C${item.coordinates.lng}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#D8FF4B] hover:underline"
                            >
                              <span>Directions</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                            <button
                              type="button"
                              onClick={() => onRemove(item.id)}
                              aria-label={`Remove ${item.name} from My Collection`}
                              className="inline-flex items-center gap-1 text-xs text-[#C6B7E2] hover:text-[#D8FF4B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
