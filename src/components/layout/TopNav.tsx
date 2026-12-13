import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActiveSection } from '../../types/place';
import { MagneticButton } from '../motion/MagneticButton';

interface TopNavProps {
  activeSection: ActiveSection;
  hasActiveDetail: boolean;
  savedCount: number;
  isAuthenticated?: boolean;
  onNavigate: (section: ActiveSection) => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: { id: ActiveSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'saved', label: 'Saved' },
  { id: 'profile', label: 'Profile' },
];

export function TopNav({
  activeSection,
  hasActiveDetail,
  savedCount,
  isAuthenticated = false,
  onNavigate,
  onOpenShare,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleNav = (section: ActiveSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5EFE2]/12 bg-[#0E231B]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-Line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          data-cursor="Home"
          className="font-display flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#F5EFE2] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] rounded-sm"
        >
          <img
            src="/assets/aistudio/image_d28f62e3.png"
            alt="Ethospace Logo"
            className="h-7 w-7 rounded-lg object-cover shadow-sm ring-1 ring-[#D8FF4B]/40"
          />
          <span>ETHOSPACE</span>
        </button>

        {/* Zone 2: Simple 4-Destination Navigation (Home | Explore | Saved | Profile) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id && !hasActiveDetail;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B] ${
                  isActive ? 'text-[#D8FF4B]' : 'text-[#C6B7E2] hover:text-[#F5EFE2]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'profile' && isAuthenticated && (
                  <span
                    title="Signed in"
                    aria-label="Signed in"
                    className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#9BE0B8] align-middle"
                  />
                )}
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="ml-1.5 font-mono-tabular text-[11px] opacity-80">
                    ({savedCount})
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-ink"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#D8FF4B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Magnetic Primary CTA + Compact mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <MagneticButton
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenShare();
            }}
            cursorLabel="Share"
            className="rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e4ff7a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8FF4B]"
          >
            Share Feeling
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden rounded-md border border-[#F5EFE2]/18 p-2 text-[#F5EFE2] hover:border-[#D8FF4B]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer & Backdrop */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute top-full left-0 right-0 z-50 border-b border-[#F5EFE2]/15 bg-[#0E231B] px-4 py-4 shadow-xl md:hidden">
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-md px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                    activeSection === item.id
                      ? 'bg-[#143025] text-[#D8FF4B]'
                      : 'text-[#F5EFE2] hover:bg-[#143025]/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedCount > 0 && (
                    <span className="font-mono-tabular text-xs text-[#C6B7E2]">
                      ({savedCount})
                    </span>
                  )}
                  {item.id === 'profile' && isAuthenticated && (
                    <span className="inline-block h-2 w-2 rounded-full bg-[#9BE0B8]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
