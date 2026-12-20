import { motion } from 'motion/react';

const CONFETTI_COLORS = ['#FDE047', '#4ADE80', '#38BDF8', '#FB7185', '#F97316', '#A78BFA'];

/**
 * Celebratory confetti and golden star burst shown on correct answers
 * and level completion screens.
 */
export function ConfettiAndStarsBurst({
  count = 36,
  repeat = false,
}: {
  count?: number;
  repeat?: boolean;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const isStar = i % 5 === 0;
        const left = `${(i * 97 + 11) % 100}%`;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const delay = (i % 9) * 0.09;
        const size = isStar ? 18 + (i % 3) * 6 : 10 + (i % 3) * 4;

        if (isStar) {
          return (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              fill={i % 2 === 0 ? '#FDE047' : '#F59E0B'}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              initial={{ y: -32, x: 0, rotate: 0, opacity: 1, scale: 0.7 }}
              animate={{
                y: '108vh',
                x: ((i % 5) - 2) * 38,
                rotate: i % 2 === 0 ? 360 : -360,
                opacity: [1, 1, 0.9, 0],
                scale: [0.8, 1.25, 0.95],
              }}
              transition={{
                duration: 2.5 + (i % 3) * 0.45,
                delay,
                repeat: repeat ? Infinity : 0,
                ease: 'easeIn',
              }}
              style={{ left, width: size, height: size }}
              className="absolute top-0 drop-shadow"
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
            </motion.svg>
          );
        }

        return (
          <motion.div
            key={i}
            initial={{ y: -28, x: 0, rotate: 0, opacity: 1 }}
            animate={{
              y: '108vh',
              x: ((i % 5) - 2) * 34,
              rotate: i % 2 === 0 ? 540 : -540,
              opacity: [1, 1, 0.85, 0],
            }}
            transition={{
              duration: 2.5 + (i % 4) * 0.45,
              delay,
              repeat: repeat ? Infinity : 0,
              ease: 'easeIn',
            }}
            style={{
              left,
              width: size,
              height: size * 0.65,
              backgroundColor: color,
              borderRadius: i % 3 === 0 ? '999px' : '3px',
            }}
            className="absolute top-0 shadow-sm"
          />
        );
      })}
    </div>
  );
}

/**
 * Natural atmospheric life layered over full-bleed 3D zoo habitats:
 * swaying corner foliage silhouettes, two graceful butterflies, drifting leaves,
 * and optional water sparkle droplets for water habitats.
 * Strictly avoids blocking the central animal.
 */
export function ZooAmbientLayer({ hasWater = false }: { hasWater?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Subtle sunlit top-left leaf canopy swaying gently */}
      <svg
        viewBox="0 0 180 120"
        className="animate-leaf-sway absolute -left-4 -top-3 h-24 w-36 opacity-55 sm:h-32 sm:w-48"
        style={{ transformOrigin: '0% 0%' }}
      >
        <path
          d="M0,0 C45,10 82,28 118,16 C86,44 58,52 12,44 Z"
          fill="#15803D"
          opacity="0.72"
        />
        <path
          d="M0,20 C36,42 74,48 106,66 C66,78 32,70 0,62 Z"
          fill="#22C55E"
          opacity="0.65"
        />
        <path
          d="M28,0 C64,22 96,42 138,54 C96,62 62,48 26,20 Z"
          fill="#166534"
          opacity="0.58"
        />
      </svg>

      {/* Subtle sunlit top-right leaf canopy swaying gently */}
      <svg
        viewBox="0 0 180 120"
        className="animate-leaf-sway absolute -right-4 -top-3 h-24 w-36 opacity-50 sm:h-32 sm:w-48"
        style={{ transformOrigin: '100% 0%', animationDelay: '1.1s' }}
      >
        <path
          d="M180,0 C135,12 96,30 62,18 C92,46 122,52 168,44 Z"
          fill="#15803D"
          opacity="0.72"
        />
        <path
          d="M180,22 C142,44 106,50 74,68 C114,80 148,72 180,64 Z"
          fill="#4ADE80"
          opacity="0.55"
        />
      </svg>

      {/* Gently drifting sunlit leaves along edges */}
      {[
        { left: '9%', top: '18%', delay: '0s', dx: '18px' },
        { left: '84%', top: '22%', delay: '1.4s', dx: '-16px' },
        { left: '16%', top: '34%', delay: '2.6s', dx: '14px' },
      ].map((leaf, i) => (
        <span
          key={i}
          style={
            {
              left: leaf.left,
              top: leaf.top,
              animationDelay: leaf.delay,
              '--lx': leaf.dx,
            } as React.CSSProperties
          }
          className="animate-leaf-nibble absolute h-2.5 w-4 rounded-full bg-[#4ADE80]/80 shadow-sm"
        />
      ))}

      {/* Graceful fluttering butterfly #1 (upper left-to-mid arc, never covers center animal) */}
      <div
        className="animate-butterfly-left absolute left-[12%] top-[24%]"
        style={{ animationDelay: '0.2s' }}
      >
        <svg viewBox="0 0 36 28" className="h-6 w-8 drop-shadow sm:h-7 sm:w-9">
          <g className="animate-wing-flap" style={{ transformOrigin: '18px 14px' }}>
            <ellipse cx="10" cy="11" rx="8" ry="6.5" fill="#FACC15" transform="rotate(-24 10 11)" />
            <ellipse cx="12" cy="19" rx="5.5" ry="4.5" fill="#F97316" transform="rotate(-12 12 19)" />
          </g>
          <g
            className="animate-wing-flap"
            style={{ transformOrigin: '18px 14px', animationDelay: '0.04s' }}
          >
            <ellipse cx="26" cy="11" rx="8" ry="6.5" fill="#FDE047" transform="rotate(24 26 11)" />
            <ellipse cx="24" cy="19" rx="5.5" ry="4.5" fill="#FB923C" transform="rotate(12 24 19)" />
          </g>
          <ellipse cx="18" cy="15" rx="1.4" ry="6" fill="#451A03" />
        </svg>
      </div>

      {/* Graceful fluttering butterfly #2 (upper right arc) */}
      <div
        className="animate-butterfly-right absolute right-[13%] top-[28%]"
        style={{ animationDelay: '1.5s' }}
      >
        <svg viewBox="0 0 36 28" className="h-5 w-7 drop-shadow sm:h-6 sm:w-8">
          <g className="animate-wing-flap" style={{ transformOrigin: '18px 14px' }}>
            <ellipse cx="10" cy="11" rx="8" ry="6.5" fill="#38BDF8" transform="rotate(-22 10 11)" />
            <ellipse cx="12" cy="19" rx="5" ry="4" fill="#7DD3FC" transform="rotate(-10 12 19)" />
          </g>
          <g className="animate-wing-flap" style={{ transformOrigin: '18px 14px' }}>
            <ellipse cx="26" cy="11" rx="8" ry="6.5" fill="#0EA5E9" transform="rotate(22 26 11)" />
            <ellipse cx="24" cy="19" rx="5" ry="4" fill="#BAE6FD" transform="rotate(10 24 19)" />
          </g>
          <ellipse cx="18" cy="15" rx="1.4" ry="5.5" fill="#0F172A" />
        </svg>
      </div>

      {/* Delicate sunlit water mist droplets for bathing elephant / stream habitats */}
      {hasWater &&
        [
          { left: '46%', top: '28%', delay: '0s', tx: '-24px', ty: '48px' },
          { left: '53%', top: '24%', delay: '0.45s', tx: '20px', ty: '52px' },
          { left: '59%', top: '32%', delay: '0.9s', tx: '28px', ty: '44px' },
          { left: '50%', top: '30%', delay: '1.2s', tx: '-14px', ty: '42px' },
        ].map((d, i) => (
          <span
            key={i}
            style={
              {
                left: d.left,
                top: d.top,
                animationDelay: d.delay,
                '--tx': d.tx,
                '--ty': d.ty,
              } as React.CSSProperties
            }
            className="animate-water-spray absolute h-2 w-2 rounded-full bg-white/85 shadow-[0_0_8px_#BAE6FD]"
          />
        ))}

      {/* Gently drifting translucent sky clouds along the top horizon (never covers main animal) */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-22vw' }}
        animate={{ x: ['-22vw', '114vw'] }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-0 top-[3%] h-14 w-44 rounded-full bg-white/32 blur-xl sm:h-16 sm:w-56"
      />
      <motion.div
        aria-hidden="true"
        initial={{ x: '110vw' }}
        animate={{ x: ['110vw', '-26vw'] }}
        transition={{ duration: 60, delay: 4, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-0 top-[9%] h-12 w-36 rounded-full bg-white/24 blur-xl sm:h-14 sm:w-48"
      />

      {/* Soft continuous diagonal warm sunbeam sweep across upper zoo canopy */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-8%', '14%', '-8%'], opacity: [0.12, 0.28, 0.12] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-12 left-[6%] h-[56%] w-[42%] -rotate-12 bg-gradient-to-b from-[#FEF9C3]/40 via-[#FEF08A]/12 to-transparent blur-2xl"
      />

      {/* Delicate floating sunlit pollen glints strictly along outer viewport margins */}
      {[
        { left: '6%', top: '42%', delay: 0, dur: 4.8 },
        { left: '93%', top: '38%', delay: 1.4, dur: 5.4 },
        { left: '8%', top: '62%', delay: 2.3, dur: 4.6 },
        { left: '91%', top: '64%', delay: 0.9, dur: 5.2 },
      ].map((p, i) => (
        <motion.span
          key={`pollen-${i}`}
          aria-hidden="true"
          style={{ left: p.left, top: p.top }}
          animate={{ y: [0, -18, 0], x: [0, 8, 0], opacity: [0.18, 0.72, 0.18] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-2 w-2 rounded-full bg-[#FEF9C3]/85 shadow-[0_0_10px_#FDE047]"
        />
      ))}

      {/* Subtle warm sunlight shimmer top-left corner */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-radial from-[#FEF9C3]/34 via-[#FEF08A]/12 to-transparent blur-2xl" />
    </div>
  );
}
