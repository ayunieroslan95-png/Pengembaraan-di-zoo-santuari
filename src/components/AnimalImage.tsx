import { useState } from 'react';
import { PawPrint } from 'lucide-react';

interface AnimalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackBg?: string;
}

export function AnimalImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackBg = '#FEF3C7',
}: AnimalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E4DEC9] p-4 text-center ${className}`}
        style={{ backgroundColor: fallbackBg }}
        role="img"
        aria-label={alt}
      >
        <PawPrint className="h-10 w-10 text-[#15803D]" />
        <span className="font-display text-lg font-bold text-[#1F2A1E]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-10px_22px_rgba(15,23,42,0.14)]"
      />
    </div>
  );
}
