import { motion, useReducedMotion } from 'framer-motion';

interface DigitalPassportStampProps {
  title: string;
  city: string;
  category: string;
  dateLabel: string;
  glyph?: string;
  variant?: 'coral' | 'butter' | 'peach' | 'lavender';
  compact?: boolean;
  index?: number;
}

const VARIANT_HEX = {
  coral: '#D8FF4B',
  butter: '#D8FF4B',
  peach: '#F5EFE2',
  lavender: '#C6B7E2',
} as const;

const STAMP_TILTS = [-4.5, 3.2, -2.5, 4.8, -3.2, 2.2];

export function DigitalPassportStamp({
  title,
  city,
  category,
  dateLabel,
  glyph = '✦',
  variant = 'butter',
  compact = false,
  index = 0,
}: DigitalPassportStampProps) {
  const prefersReduced = useReducedMotion();
  const hex = VARIANT_HEX[variant];
  const tilt = prefersReduced ? 0 : STAMP_TILTS[index % STAMP_TILTS.length];

  if (compact) {
    return (
      <div
        className="inline-flex items-center gap-2 border border-dashed px-2.5 py-1 text-[10px] font-mono-tabular uppercase tracking-wider select-none"
        style={{
          borderColor: `${hex}88`,
          color: hex,
          transform: `rotate(${tilt * 0.45}deg)`,
          backgroundColor: 'rgba(14, 35, 27, 0.78)',
        }}
      >
        <span aria-hidden="true">{glyph}</span>
        <span className="truncate max-w-[110px]">{city}</span>
        <span aria-hidden="true">·</span>
        <span>{dateLabel}</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? undefined : { opacity: 0, scale: 0.9, rotate: tilt * 1.4 }}
      animate={{ opacity: 1, scale: 1, rotate: tilt }}
      whileHover={prefersReduced ? undefined : { scale: 1.04, rotate: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col items-center justify-center rounded-full border-2 border-dashed p-3 text-center select-none bg-[#0E231B]/88 shadow-lg"
      style={{
        width: 146,
        height: 146,
        borderColor: `${hex}AA`,
        color: hex,
      }}
    >
      <div
        className="pointer-events-none absolute inset-1.5 rounded-full border"
        style={{ borderColor: `${hex}44` }}
        aria-hidden="true"
      />
      <span className="font-mono-tabular text-[9px] tracking-[0.18em] uppercase opacity-85">
        {city}
      </span>
      <span className="my-1 text-lg leading-none" aria-hidden="true">
        {glyph}
      </span>
      <p className="font-display text-[11px] font-semibold leading-tight text-[#F5EFE2] line-clamp-2 px-2">
        {title}
      </p>
      <span className="mt-1 font-mono-tabular text-[9px] uppercase tracking-wider opacity-85">
        {category}
      </span>
      <span className="mt-0.5 font-mono-tabular text-[8px] text-[#C6B7E2]">
        {dateLabel}
      </span>
    </motion.div>
  );
}
