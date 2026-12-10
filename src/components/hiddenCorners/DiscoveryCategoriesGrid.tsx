import { motion } from 'framer-motion';
import { DISCOVERY_CATEGORIES } from '../../data/hiddenCornersData';
import { DiscoveryCategory, HiddenCornerPlace } from '../../types/hiddenCorners';

interface DiscoveryCategoriesGridProps {
  allCorners: HiddenCornerPlace[];
  selectedCategory: DiscoveryCategory | 'All';
  onSelectCategory: (category: DiscoveryCategory | 'All') => void;
}

export function DiscoveryCategoriesGrid({
  allCorners,
  selectedCategory,
  onSelectCategory,
}: DiscoveryCategoriesGridProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-[#B8B2D8] uppercase">
            Curated Moods
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#F5EFE6] sm:text-2xl">
            Browse by Corner Personality
          </h2>
        </div>

        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-xs font-medium text-[#5CE1E6] hover:underline underline-offset-4"
          >
            Show all categories
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DISCOVERY_CATEGORIES.map((cat, idx) => {
          const isSelected = selectedCategory === cat.id;
          const count = allCorners.filter((p) => p.categories.includes(cat.id)).length;

          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'All' : cat.id)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.03 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              className={`group relative flex flex-col justify-between border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] ${
                isSelected
                  ? 'border-[#5CE1E6]/80 bg-[#151E36]'
                  : 'border-[#F5EFE6]/12 bg-[#10172B] hover:border-[#F5EFE6]/30'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="hc-category-active-bar"
                  transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                  className="absolute inset-x-0 top-0 h-0.5 bg-[#5CE1E6]"
                />
              )}
              <div className="flex items-center justify-between gap-2 w-full">
                <span
                  className="text-lg leading-none"
                  style={{ color: cat.accentHex }}
                  aria-hidden="true"
                >
                  {cat.glyph}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#B8B2D8]">
                  {count} corners
                </span>
              </div>

              <div className="mt-3">
                <h3 className="font-display text-sm font-semibold text-[#F5EFE6] group-hover:text-[#5CE1E6] transition-colors">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8B2D8]">
                  {cat.poeticHint}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
