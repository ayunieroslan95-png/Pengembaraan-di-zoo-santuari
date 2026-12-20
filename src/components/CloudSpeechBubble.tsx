import type { ReactNode } from 'react';

interface CloudSpeechBubbleProps {
  children: ReactNode;
  borderColor?: string;
  accentTint?: string;
  tail?: 'left' | 'right' | 'bottom-left' | 'bottom-right' | 'bottom-center' | 'none';
  className?: string;
  innerClassName?: string;
}

/**
 * Fluffy scalloped storybook cloud dialog box ("bentuk awan").
 * Uses a seamless SVG cloud silhouette with zero internal seam lines plus
 * soft trailing cloud puff circles pointing toward the speaking zookeeper.
 */
export function CloudSpeechBubble({
  children,
  borderColor = '#38BDF8',
  accentTint = '#E0F2FE',
  tail = 'left',
  className = '',
  innerClassName = '',
}: CloudSpeechBubbleProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Seamless scalloped fluffy cloud backdrop */}
      <svg
        viewBox="0 0 320 156"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] overflow-visible drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)]"
      >
        <path
          d="M 54 128
             C 24 128 8 106 16 80
             C 6 56 24 30 56 30
             C 68 8 106 4 128 22
             C 150 2 198 2 218 22
             C 248 6 286 18 288 46
             C 314 52 318 86 298 108
             C 304 130 278 144 252 136
             C 232 152 190 152 170 138
             C 146 154 102 150 86 134
             C 74 140 60 136 54 128 Z"
          fill={accentTint}
          stroke={borderColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 58 121
             C 31 121 18 102 25 80
             C 16 59 32 36 60 36
             C 72 16 106 12 126 29
             C 148 11 194 11 214 29
             C 242 15 277 25 279 50
             C 302 55 306 84 288 103
             C 293 122 271 134 248 127
             C 229 141 191 141 172 129
             C 149 143 108 140 92 125
             C 80 131 66 128 58 121 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Cute trailing cloud puff circles pointing at the zookeeper */}
      {tail === 'left' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -left-6 top-[62%] h-5 w-5 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-md"
          />
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -left-10 top-[70%] h-3 w-3 -translate-y-1/2 rounded-full border-[2.5px] bg-white shadow-sm"
          />
        </>
      )}

      {tail === 'right' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -right-6 top-[64%] h-5 w-5 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-md"
          />
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -right-10 top-[74%] h-3 w-3 -translate-y-1/2 rounded-full border-[2.5px] bg-white shadow-sm"
          />
        </>
      )}

      {tail === 'bottom-right' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-7 right-7 h-5 w-5 rounded-full border-[3px] bg-white shadow-md"
          />
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-11 right-3 h-3 w-3 rounded-full border-[2.5px] bg-white shadow-sm"
          />
        </>
      )}

      {tail === 'bottom-left' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-7 left-7 h-5 w-5 rounded-full border-[3px] bg-white shadow-md"
          />
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-11 left-3 h-3 w-3 rounded-full border-[2.5px] bg-white shadow-sm"
          />
        </>
      )}

      {tail === 'bottom-center' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-7 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] bg-white shadow-md"
          />
          <span
            aria-hidden="true"
            style={{ borderColor }}
            className="pointer-events-none absolute -bottom-10 left-[46%] h-2.5 w-2.5 rounded-full border-2 bg-white shadow-sm"
          />
        </>
      )}

      {/* Safe padded interior content */}
      <div className={`relative z-10 px-4 py-2 ${innerClassName}`}>{children}</div>
    </div>
  );
}
