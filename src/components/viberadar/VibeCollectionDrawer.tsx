import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, ExternalLink, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { RADAR_CATEGORY_META } from '../../data/vibeRadarConfig';
import { SavedRadarPlace } from '../../types/vibeRadar';

interface VibeCollectionDrawerProps {
  isOpen: boolean;
  collection: SavedRadarPlace[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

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
          className="fixed inset-0 z-50 flex justify-end bg-[#090D1A]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vibe-collection-title"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-[#F5EFE6]/15 bg-[#10172B]"
          >
            <div className="flex items-center justify-between border-b border-[#F5EFE6]/12 px-5 py-4">
              <div>
                <p className="text-[11px] font-medium tracking-widest text-[#5CE1E6] uppercase">
                  Personal Saved Spots
                </p>
                <h2
                  id="vibe-collection-title"
                  className="font-display text-xl font-semibold text-[#F5EFE6]"
                >
                  My Collection ({collection.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close My Collection"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md border border-[#F5EFE6]/15 text-[#B8B2D8] hover:text-[#F5EFE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {collection.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-[#F5EFE6]/10 bg-[#090D1A] px-6 py-12 text-center">
                  <Bookmark className="h-8 w-8 text-[#B8B2D8]" aria-hidden="true" />
                  <p className="mt-3 font-display text-base font-medium text-[#F5EFE6]">
                    Your collection is empty
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#B8B2D8]">
                    Bookmark cafés, bookstores, gardens, or galleries from VibeRadar to
                    keep them saved in this browser.
                  </p>
                </div>
              ) : (
                collection.map((item) => {
                  const meta = RADAR_CATEGORY_META[item.category];
                  return (
                    <div
                      key={item.id}
                      className="border border-[#F5EFE6]/12 bg-[#090D1A] overflow-hidden"
                    >
                      <div className="flex gap-3 p-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 object-cover shrink-0 bg-[#10172B]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[11px] text-[#5CE1E6]">
                            {meta.glyph} {item.category} · Saved {item.savedAt}
                          </p>
                          <h3 className="font-display text-sm font-semibold text-[#F5EFE6] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#B8B2D8] line-clamp-1">
                            {item.address}
                          </p>
                          <div className="flex items-center justify-between pt-1.5">
                            <a
                              href={`https://www.openstreetmap.org/directions?to=${item.coordinates.lat}%2C${item.coordinates.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#5CE1E6] hover:underline"
                            >
                              <span>Directions</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                            <button
                              type="button"
                              onClick={() => onRemove(item.id)}
                              aria-label={`Remove ${item.name} from My Collection`}
                              className="inline-flex items-center gap-1 text-xs text-[#B8B2D8] hover:text-[#FF6B6B]"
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
