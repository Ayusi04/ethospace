import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ButtonHTMLAttributes, MouseEvent, ReactNode, useRef } from 'react';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
  cursorLabel?: string;
}

export function MagneticButton({
  children,
  strength = 0.24,
  cursorLabel,
  className = '',
  onClick,
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !buttonRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-10, Math.min(10, offsetX * strength)));
    rawY.set(Math.max(-8, Math.min(8, offsetY * strength)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      style={prefersReduced ? undefined : { x, y }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      data-cursor={cursorLabel}
      className={className}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
