import { ImageOff } from 'lucide-react';
import { useState } from 'react';

interface VenuePhotoProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function VenuePhoto({
  src,
  alt,
  className = '',
  fallbackLabel = 'Venue photo unavailable',
}: VenuePhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={className}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${alt}: ${fallbackLabel}`}
      className={`${className} flex flex-col items-center justify-center gap-2 bg-[#143025] px-3 text-center text-xs text-[#C6B7E2]`}
    >
      <ImageOff className="h-5 w-5" aria-hidden="true" />
      <span>{fallbackLabel}</span>
    </div>
  );
}
