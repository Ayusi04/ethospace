import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { ActiveSection } from '../../types/place';
import { MagneticButton } from '../motion/MagneticButton';

interface TopNavProps {
  activeSection: ActiveSection;
  hasActiveDetail: boolean;
  onNavigate: (section: ActiveSection) => void;
  onOpenMethodology: () => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: { id: ActiveSection; label: string }[] = [
  { id: 'explore', label: 'Explore' },
  { id: 'viberadar', label: 'VibeRadar' },
  { id: 'hidden-corners', label: 'Hidden Corners' },
  { id: 'map', label: 'Experience Map' },
  { id: 'visualize', label: 'Visualizations' },
];

export function TopNav({
  activeSection,
  hasActiveDetail,
  onNavigate,
  onOpenMethodology,
  onOpenShare,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (section: ActiveSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5EFE6]/10 bg-[#090D1A]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('explore')}
          data-cursor="Home"
          className="font-display flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#F5EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] rounded-sm"
        >
          <motion.svg
            whileHover={{ rotate: 45 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#FF6B6B] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="12" cy="12" r="8.5" className="opacity-55" />
            <circle cx="12" cy="12" r="3" className="text-[#5CE1E6]" stroke="currentColor" />
            <path d="M12 1.5v3.5M12 19v3.5M1.5 12H5M19 12h3.5" strokeLinecap="round" />
          </motion.svg>
          <span>ETHOSPACE</span>
        </button>

        {/* Zone 2: Concise single-line animated navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id && !hasActiveDetail;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] ${
                  isActive ? 'text-[#5CE1E6]' : 'text-[#B8B2D8] hover:text-[#F5EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-ink"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#5CE1E6]"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenMethodology}
            className="py-1 text-sm font-medium text-[#B8B2D8] hover:text-[#F5EFE6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6]"
          >
            Methodology
          </button>
        </nav>

        {/* Zone 3: 1 Magnetic Primary CTA + Compact mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <MagneticButton
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenShare();
            }}
            cursorLabel="Share"
            className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] ${
              activeSection === 'share'
                ? 'bg-[#5CE1E6] text-[#090D1A]'
                : 'bg-[#FF6B6B] text-[#090D1A] hover:bg-[#ff8282]'
            }`}
          >
            Share Experience
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden rounded-md border border-[#F5EFE6]/15 p-2 text-[#F5EFE6] hover:border-[#5CE1E6]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#F5EFE6]/10 bg-[#090D1A] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('explore')}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                activeSection === 'explore' ? 'bg-[#10172B] text-[#5CE1E6]' : 'text-[#F5EFE6]'
              }`}
            >
              Explore Places
            </button>
            <button
              type="button"
              onClick={() => handleNav('viberadar')}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                activeSection === 'viberadar' ? 'bg-[#10172B] text-[#5CE1E6]' : 'text-[#F5EFE6]'
              }`}
            >
              VibeRadar
            </button>
            <button
              type="button"
              onClick={() => handleNav('hidden-corners')}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                activeSection === 'hidden-corners' ? 'bg-[#10172B] text-[#5CE1E6]' : 'text-[#F5EFE6]'
              }`}
            >
              Hidden Corners
            </button>
            <button
              type="button"
              onClick={() => handleNav('map')}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                activeSection === 'map' ? 'bg-[#10172B] text-[#5CE1E6]' : 'text-[#F5EFE6]'
              }`}
            >
              Experience Map
            </button>
            <button
              type="button"
              onClick={() => handleNav('visualize')}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                activeSection === 'visualize' ? 'bg-[#10172B] text-[#5CE1E6]' : 'text-[#F5EFE6]'
              }`}
            >
              Emotion Visualizations
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMethodology();
              }}
              className="rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#B8B2D8]"
            >
              Methodology &amp; Data Notice
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
