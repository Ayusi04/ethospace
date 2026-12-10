import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const media = window.matchMedia('(pointer: fine)');
    const syncPointerMode = () => setEnabled(media.matches && window.innerWidth >= 1024);
    syncPointerMode();
    media.addEventListener('change', syncPointerMode);
    window.addEventListener('resize', syncPointerMode);

    return () => {
      media.removeEventListener('change', syncPointerMode);
      window.removeEventListener('resize', syncPointerMode);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const labeledEl = target?.closest<HTMLElement>('[data-cursor]');
      const interactiveEl = target?.closest<HTMLElement>(
        'button, a, [role="button"], input, select, textarea'
      );

      setHoverLabel(labeledEl?.getAttribute('data-cursor') ?? null);
      setIsInteractive(Boolean(labeledEl || interactiveEl));
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, visible, rawX, rawY]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: hoverLabel ? 72 : isInteractive ? 42 : 28,
          height: hoverLabel ? 72 : isInteractive ? 42 : 28,
          borderColor: hoverLabel
            ? 'rgba(255, 107, 107, 0.9)'
            : isInteractive
              ? 'rgba(92, 225, 230, 0.85)'
              : 'rgba(245, 239, 230, 0.38)',
          backgroundColor: hoverLabel
            ? 'rgba(16, 23, 43, 0.86)'
            : isInteractive
              ? 'rgba(92, 225, 230, 0.08)'
              : 'transparent',
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center rounded-full border backdrop-blur-[1px]"
      >
        {hoverLabel ? (
          <span className="font-display text-[10px] font-semibold tracking-wider text-[#F5EFE6] uppercase">
            {hoverLabel}
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-[#F5EFE6]" />
        )}
      </motion.div>
    </div>
  );
}
