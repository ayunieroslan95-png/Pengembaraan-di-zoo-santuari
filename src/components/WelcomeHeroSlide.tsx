import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Volume2, Smile, X, Sparkles } from 'lucide-react';
import { soundEngine, cleanPlayerName, personalizeZookeeperText } from '../utils/soundEngine';
import { CloudSpeechBubble } from './CloudSpeechBubble';

interface WelcomeHeroSlideProps {
  replayKey: number;
  playerName: string;
  onChangePlayerName: (name: string) => void;
  onStartGame: () => void;
}

interface CoverAnimalSpot {
  id: string;
  name: string;
  speech: string;
  greeting: string;
  x: number;
  y: number;
  accent: string;
  bubbleSide: 'left' | 'right' | 'top';
}

const COVER_IMAGE = '/src/assets/images/zoo_cover_santuari_3d_1797751406670.jpg';
const ZOOKEEPER_WELCOME = 'Selamat datang ke Zoo Santuari!';

const COVER_ANIMALS: CoverAnimalSpot[] = [
  {
    id: 'zirafah',
    name: 'Zirafah',
    speech: 'Hai, saya ialah zirafah. Selamat datang ke Zoo Santuari!',
    greeting: 'Seronoknya dapat jumpa kawan baru!',
    x: 9,
    y: 23,
    accent: '#D97706',
    bubbleSide: 'right',
  },
  {
    id: 'gajah',
    name: 'Gajah',
    speech: 'Hai, saya ialah gajah. Jom masuk ke dalam zoo yang cantik ini!',
    greeting: 'Jom meneroka zoo bersama kami!',
    x: 13.5,
    y: 44,
    accent: '#0284C7',
    bubbleSide: 'right',
  },
  {
    id: 'kuda_belang',
    name: 'Kuda Belang',
    speech: 'Hai, saya ialah kuda belang. Cantik tak belang badan saya?',
    greeting: 'Selamat datang ke Zoo Santuari!',
    x: 7,
    y: 62,
    accent: '#334155',
    bubbleSide: 'right',
  },
  {
    id: 'rusa',
    name: 'Rusa',
    speech: 'Hai, saya ialah rusa. Mari bermain bersama kami di zoo!',
    greeting: 'Nyaman dan bersihnya taman ini!',
    x: 18,
    y: 67,
    accent: '#B45309',
    bubbleSide: 'right',
  },
  {
    id: 'arnab',
    name: 'Arnab',
    speech: 'Hai, saya ialah arnab. Jom tolong penjaga zoo cari kunci!',
    greeting: 'Yeay, mari mula pengembaraan!',
    x: 14.5,
    y: 83,
    accent: '#EC4899',
    bubbleSide: 'top',
  },
  {
    id: 'singa',
    name: 'Singa',
    speech: 'Hai, saya ialah singa. Saya berehat di atas batu air terjun!',
    greeting: 'Selamat datang ke Zoo Santuari!',
    x: 40.5,
    y: 49,
    accent: '#C2410C',
    bubbleSide: 'top',
  },
  {
    id: 'flamingo',
    name: 'Flamingo',
    speech: 'Hai, kami burung flamingo merah jambu di kolam air terjun!',
    greeting: 'Sejuk dan bersihnya air kolam!',
    x: 46,
    y: 68,
    accent: '#DB2777',
    bubbleSide: 'top',
  },
  {
    id: 'panda',
    name: 'Panda',
    speech: 'Hai, saya ialah panda. Suka tak lihat zoo yang hijau ini?',
    greeting: 'Segarnya udara hutan di sini!',
    x: 56,
    y: 59,
    accent: '#15803D',
    bubbleSide: 'top',
  },
  {
    id: 'kakaktua',
    name: 'Burung Kakak Tua',
    speech: 'Hai, saya burung kakak tua! Selamat datang ke Zoo Santuari!',
    greeting: 'Cantik dan cerianya pagi ini!',
    x: 92,
    y: 13,
    accent: '#DC2626',
    bubbleSide: 'left',
  },
];

// Gentle, natural masked motion layers matching the exact coordinates of our 16:9 cover
const LIVING_ANIMAL_PATCHES = [
  {
    id: 'live-giraffe',
    clip: 'radial-gradient(ellipse 9% 19% at 9% 23%, #000 50%, transparent 100%)',
    origin: '6% 42%',
    animate: { rotate: [0, 2.2, -1.2, 0], y: [0, -2, 0.5, 0] },
    duration: 4.8,
  },
  {
    id: 'live-elephant',
    clip: 'radial-gradient(ellipse 13% 16% at 13% 44%, #000 52%, transparent 100%)',
    origin: '12% 58%',
    animate: { y: [0, -3.5, 0.8, 0], rotate: [0, 1.4, -0.8, 0] },
    duration: 4.2,
  },
  {
    id: 'live-bunny',
    clip: 'radial-gradient(ellipse 6.5% 11% at 15% 83%, #000 55%, transparent 100%)',
    origin: '15% 91%',
    animate: { y: [0, -5, 0, -2.5, 0], rotate: [0, -2.5, 2.5, 0] },
    duration: 3.1,
  },
  {
    id: 'live-penguin',
    clip: 'radial-gradient(ellipse 6% 12% at 24% 83%, #000 55%, transparent 100%)',
    origin: '24% 92%',
    animate: { rotate: [0, 3.2, -3.2, 0], y: [0, -2, 0] },
    duration: 3.5,
  },
  {
    id: 'live-macaw',
    clip: 'radial-gradient(ellipse 6.5% 13% at 92% 13%, #000 54%, transparent 100%)',
    origin: '91% 20%',
    animate: { rotate: [0, 3.5, -2, 0], y: [0, -2.2, 0.8, 0] },
    duration: 3.3,
  },
  {
    id: 'live-redpanda',
    clip: 'radial-gradient(ellipse 7% 9% at 64% 52%, #000 52%, transparent 100%)',
    origin: '64% 58%',
    animate: { y: [0, -2.5, 0], rotate: [0, -1.6, 1.2, 0] },
    duration: 3.8,
  },
  {
    id: 'live-flamingos',
    clip: 'radial-gradient(ellipse 10% 11% at 46% 68%, #000 52%, transparent 100%)',
    origin: '46% 74%',
    animate: { y: [0, -2, 0.6, 0], x: [0, 2.5, -1.5, 0] },
    duration: 4.4,
  },
  {
    id: 'live-keeper',
    clip: 'radial-gradient(ellipse 10% 28% at 75% 60%, #000 54%, transparent 100%)',
    origin: '75% 88%',
    animate: { y: [0, -2.4, 0], scale: [1, 1.012, 1] },
    duration: 4.0,
  },
];

// Graceful fluttering butterflies gliding across the sunlit entrance
const BUTTERFLIES = [
  { id: 'bf-1', color: '#FDE047', wing: '#F59E0B', startX: '24%', startY: '40%', dx: [0, 90, 180, 120, 0], dy: [0, -28, 8, -18, 0], dur: 11, delay: 0 },
  { id: 'bf-2', color: '#F9A8D4', wing: '#EC4899', startX: '56%', startY: '46%', dx: [0, -65, -130, -50, 0], dy: [0, -24, 14, -12, 0], dur: 12.5, delay: 1.5 },
  { id: 'bf-3', color: '#7DD3FC', wing: '#0284C7', startX: '31%', startY: '72%', dx: [0, 75, 130, 55, 0], dy: [0, -34, -10, -22, 0], dur: 10, delay: 0.7 },
  { id: 'bf-4', color: '#BEF264', wing: '#65A30D', startX: '64%', startY: '32%', dx: [0, -55, -20, 35, 0], dy: [0, 18, -16, 12, 0], dur: 9.5, delay: 2.2 },
];

// Sparkling morning golden pollen/fireflies floating gently
const SPARKLE_MOTES = [
  { left: '16%', top: '34%', size: 6, delay: 0.2, dur: 4.2 },
  { left: '28%', top: '26%', size: 8, delay: 0.9, dur: 4.8 },
  { left: '36%', top: '42%', size: 5, delay: 1.6, dur: 3.9 },
  { left: '48%', top: '35%', size: 7, delay: 0.4, dur: 5.1 },
  { left: '59%', top: '44%', size: 6, delay: 1.3, dur: 4.5 },
  { left: '68%', top: '28%', size: 7, delay: 2.0, dur: 4.7 },
  { left: '80%', top: '24%', size: 6, delay: 0.7, dur: 4.1 },
  { left: '42%', top: '62%', size: 8, delay: 1.1, dur: 3.8 },
  { left: '52%', top: '72%', size: 5, delay: 2.4, dur: 4.4 },
  { left: '22%', top: '74%', size: 6, delay: 1.8, dur: 4.9 },
];

// Soft falling tropical leaves drifting down from the sunlit canopy
const DRIFTING_LEAVES = [
  { left: '12%', color: '#86EFAC', delay: 0, dur: 10, size: 14 },
  { left: '34%', color: '#4ADE80', delay: 2.8, dur: 12, size: 12 },
  { left: '61%', color: '#A3E635', delay: 1.4, dur: 11, size: 13 },
  { left: '84%', color: '#86EFAC', delay: 4.2, dur: 10.5, size: 14 },
];

function ButterflySvg({ color, wing }: { color: string; wing: string }) {
  return (
    <motion.svg
      viewBox="0 0 36 28"
      className="h-5 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] sm:h-6 sm:w-7"
      animate={{ scaleX: [1, 0.25, 1, 0.3, 1] }}
      transition={{ duration: 0.42, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M18 14 C10 2 1 4 4 14 C6 20 14 19 18 14 Z" fill={color} stroke={wing} strokeWidth="1.4" />
      <path d="M18 14 C26 2 35 4 32 14 C30 20 22 19 18 14 Z" fill={color} stroke={wing} strokeWidth="1.4" />
      <path d="M18 15 C12 22 6 26 11 26 C15 26 17 20 18 15 Z" fill={wing} />
      <path d="M18 15 C24 22 30 26 25 26 C21 26 19 20 18 15 Z" fill={wing} />
      <ellipse cx="18" cy="14" rx="1.6" ry="5" fill="#1F2937" />
    </motion.svg>
  );
}

export function WelcomeHeroSlide({
  replayKey,
  playerName,
  onChangePlayerName,
  onStartGame,
}: WelcomeHeroSlideProps) {
  const [activeAnimal, setActiveAnimal] = useState<CoverAnimalSpot | null>(null);

  const cleanedName = cleanPlayerName(playerName);
  const welcomeLine = personalizeZookeeperText(ZOOKEEPER_WELCOME, cleanedName);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      soundEngine.speakZookeeper(ZOOKEEPER_WELCOME);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [replayKey]);

  const handleAnimalTap = (spot: CoverAnimalSpot) => {
    soundEngine.startAmbientMusic();
    setActiveAnimal((cur) => (cur?.id === spot.id ? null : spot));
    soundEngine.speakThenPlayAnimal(spot.speech, spot.id);
  };

  const handleKeeperSpeak = () => {
    soundEngine.startAmbientMusic();
    setActiveAnimal(null);
    soundEngine.speakZookeeper(ZOOKEEPER_WELCOME);
  };

  const handleStartSubmit = () => {
    const finalName = cleanPlayerName(playerName);
    soundEngine.setPlayerName(finalName);
    onChangePlayerName(finalName);
    onStartGame();
  };

  return (
    <div
      key={replayKey}
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#15803D] to-[#0B3A1E] select-none"
    >
      {/* Soft blurred ambient backdrop filling any extra screen ratio seamlessly */}
      <img
        src={COVER_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-60 blur-2xl"
      />

      {/* Uncropped full-visibility 16:9 stage — shows 100% of the entire Zoo Santuari gate & characters */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: 'min(100vw, calc(100dvh * 16 / 9))',
          height: 'min(100dvh, calc(100vw * 9 / 16))',
        }}
        className="relative z-10 overflow-hidden shadow-[0_12px_48px_rgba(0,0,0,0.45)]"
      >
        <img
          src={COVER_IMAGE}
          alt="Pintu gerbang zoo mewah bertulisan SELAMAT DATANG KE ZOO SANTUARI dengan pelbagai haiwan ceria dan penjaga zoo memegang baby panda"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain contrast-[1.03] saturate-[1.06]"
        />

        {/* Natural living animal & smiling zookeeper breathing/swaying patches */}
        {LIVING_ANIMAL_PATCHES.map((layer) => (
          <motion.img
            key={layer.id}
            src={COVER_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            animate={layer.animate}
            transition={{ duration: layer.duration, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              maskImage: layer.clip,
              WebkitMaskImage: layer.clip,
              transformOrigin: layer.origin,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain contrast-[1.03] saturate-[1.06]"
          />
        ))}

        {/* Golden Morning Sunbeams softly sweeping across the luxury glass domes */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.16, 0.34, 0.16], x: ['-4%', '3%', '-4%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'linear-gradient(120deg, transparent 10%, rgba(254,249,195,0.45) 35%, transparent 52%, rgba(254,240,138,0.28) 70%, transparent 90%)',
          }}
          className="pointer-events-none absolute inset-0 mix-blend-screen"
        />

        {/* Gleaming Golden Sunlight Shimmer gliding across "SELAMAT DATANG KE ZOO SANTUARI" */}
        <div
          aria-hidden="true"
          style={{ left: '25%', top: '4%', width: '50%', height: '24%' }}
          className="pointer-events-none absolute overflow-hidden rounded-[45%]"
        >
          <motion.div
            animate={{ x: ['-120%', '220%'] }}
            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
            className="h-full w-24 -skew-x-25 bg-gradient-to-r from-transparent via-[#FEF9C3]/65 to-transparent"
          />
        </div>

        {/* Warm flickering vintage lantern glow right beside the zookeeper */}
        <motion.div
          aria-hidden="true"
          style={{ left: '83.3%', top: '42.5%' }}
          animate={{ scale: [0.92, 1.18, 0.96, 1.1, 0.92], opacity: [0.45, 0.85, 0.55, 0.78, 0.45] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#FEF08A] via-[#F59E0B]/45 to-transparent mix-blend-screen"
        />

        {/* Sparkling Waterfall Mist & Shimmering Pool Ripples */}
        <motion.div
          aria-hidden="true"
          style={{ left: '39.5%', top: '69%' }}
          animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.35, 0.7, 0.35], y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-10 w-18 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-white/85 via-[#BAE6FD]/45 to-transparent"
        />
        {[
          { left: '41%', top: '73%', delay: 0 },
          { left: '47%', top: '74%', delay: 0.9 },
          { left: '44%', top: '76%', delay: 1.7 },
        ].map((r, i) => (
          <motion.span
            key={`wf-rip-${i}`}
            aria-hidden="true"
            style={{ left: r.left, top: r.top }}
            animate={{ scale: [0.4, 1.9], opacity: [0.65, 0] }}
            transition={{ duration: 2.5, delay: r.delay, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute h-3.5 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/85"
          />
        ))}

        {/* Floating Golden Pollen & Firefly Sparkles */}
        {SPARKLE_MOTES.map((m, idx) => (
          <motion.span
            key={`mote-${idx}`}
            aria-hidden="true"
            style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
            animate={{
              y: [0, -18, 0],
              x: [0, idx % 2 === 0 ? 8 : -8, 0],
              opacity: [0.15, 0.95, 0.15],
              scale: [0.7, 1.25, 0.7],
            }}
            transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute rounded-full bg-[#FEF9C3] shadow-[0_0_10px_#FDE047]"
          />
        ))}

        {/* Gentle Drifting Sunlit Canopy Leaves */}
        {DRIFTING_LEAVES.map((leaf, idx) => (
          <motion.span
            key={`leaf-${idx}`}
            aria-hidden="true"
            style={{
              left: leaf.left,
              top: '-4%',
              width: leaf.size,
              height: leaf.size * 0.65,
              backgroundColor: leaf.color,
            }}
            initial={{ y: '0%', x: 0, rotate: 0, opacity: 0 }}
            animate={{
              y: ['0vh', '105vh'],
              x: [0, idx % 2 === 0 ? 45 : -45, idx % 2 === 0 ? -15 : 20],
              rotate: [0, 180, 360],
              opacity: [0, 0.85, 0.75, 0],
            }}
            transition={{ duration: leaf.dur, delay: leaf.delay, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute rounded-[75%_15%_75%_15%] shadow-sm"
          />
        ))}

        {/* Fluttering Colorful Tropical Butterflies */}
        {BUTTERFLIES.map((bf) => (
          <motion.div
            key={bf.id}
            aria-hidden="true"
            style={{ left: bf.startX, top: bf.startY }}
            animate={{ x: bf.dx, y: bf.dy }}
            transition={{ duration: bf.dur, delay: bf.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute z-[14]"
          >
            <ButterflySvg color={bf.color} wing={bf.wing} />
          </motion.div>
        ))}

        {/* Clickable Zookeeper hotspot on the right of the entrance gate */}
        <button
          type="button"
          onClick={handleKeeperSpeak}
          aria-label="Klik Penjaga Zoo untuk dengar ucapan"
          style={{ left: '75%', top: '60%' }}
          className="absolute z-[15] h-[46%] w-[16%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white"
        />

        {/* Animated Fluffy Cloud-Shaped ("bentuk awan") Zookeeper Welcome Dialog */}
        <motion.div
          style={{ right: '27.5%', top: '29%' }}
          initial={{ opacity: 0, scale: 0.45, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.35 }}
          className="absolute z-20 hidden w-[19%] min-w-[155px] max-w-[215px] sm:block"
        >
          <motion.div
            animate={{ y: [0, -4.5, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <CloudSpeechBubble
              borderColor="#38BDF8"
              accentTint="#E0F2FE"
              tail="right"
              innerClassName="flex items-center gap-1.5 px-2.5 py-1.5 text-left"
            >
              <div className="min-w-0 flex-1">
                <span className="flex items-center gap-1 font-display text-[9px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                  <Sparkles className="h-2.5 w-2.5 text-[#F59E0B]" />
                  <span>Penjaga Zoo</span>
                </span>
                <p className="font-display text-[11px] font-extrabold leading-snug text-[#1F2A1E] md:text-xs">
                  &ldquo;{welcomeLine}&rdquo;
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.92 }}
                onClick={handleKeeperSpeak}
                aria-label="Dengar ucapan Penjaga Zoo"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0284C7] bg-[#FEF08A] text-[#0C4A6E] shadow-sm hover:bg-[#FDE047]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </motion.button>
            </CloudSpeechBubble>
          </motion.div>
        </motion.div>

        {/* Interactive Animal Audio Hotspots with Inviting Pulsing Sonar Rings */}
        {COVER_ANIMALS.map((spot, idx) => {
          const isActive = activeAnimal?.id === spot.id;

          return (
            <div
              key={spot.id}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="absolute z-[16] -translate-x-1/2 -translate-y-1/2"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.18 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleAnimalTap(spot)}
                aria-label={`Klik ${spot.name} untuk dengar suara`}
                className="group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9"
              >
                {/* Gentle pulsing ring so children immediately spot tappable animals */}
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.85, 1.55], opacity: [0.75, 0] }}
                  transition={{
                    duration: 2.3,
                    delay: idx * 0.28,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ borderColor: '#FFFFFF' }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2"
                />

                <span
                  style={{
                    backgroundColor: isActive ? '#FDE047' : 'rgba(255,253,245,0.94)',
                    boxShadow: `0 2.5px 0 ${spot.accent}, 0 5px 10px rgba(15,23,42,0.28)`,
                    borderColor: spot.accent,
                  }}
                  className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 group-hover:bg-[#FEF08A] sm:h-7 sm:w-7"
                >
                  <Volume2 className="h-3.5 w-3.5" style={{ color: spot.accent }} />
                </span>

                <span
                  style={{ backgroundColor: spot.accent }}
                  className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white px-1.5 py-0.5 font-display text-[10px] font-bold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100"
                >
                  {spot.name}
                </span>
              </motion.button>

              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.75, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: 4 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                    className={`absolute z-30 w-44 sm:w-48 ${
                      spot.bubbleSide === 'right'
                        ? 'left-9 top-1/2 -translate-y-1/2 sm:left-11'
                        : spot.bubbleSide === 'left'
                          ? 'right-9 top-1/2 -translate-y-1/2 sm:right-11'
                          : 'bottom-9 left-1/2 -translate-x-1/2 sm:bottom-11'
                    }`}
                  >
                    <CloudSpeechBubble
                      borderColor={spot.accent}
                      accentTint="#FFFBEB"
                      tail="none"
                      innerClassName="px-2.5 py-1.5 text-left"
                    >
                      <span
                        style={{ color: spot.accent }}
                        className="block font-display text-[11px] font-extrabold"
                      >
                        {spot.name}
                      </span>
                      <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#1F2A1E]">
                        &ldquo;{personalizeZookeeperText(spot.greeting, cleanedName)}&rdquo;
                      </p>
                    </CloudSpeechBubble>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.div>

      {/* Subtle bottom pathway vignette so the compact name input and Start button pop crisply */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#0B2A18]/45 to-transparent"
      />

      {/* Animated Compact Bottom Dock: Small Name Input + Sparkling MULA Button */}
      <motion.div
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 210, damping: 18, delay: 0.45 }}
        className="fixed inset-x-0 bottom-3 z-20 flex flex-col items-center gap-1.5 px-3 sm:bottom-3.5"
      >
        {/* Mobile-only compact zookeeper cloud dialog */}
        <div className="w-full max-w-[270px] sm:hidden">
          <CloudSpeechBubble
            borderColor="#38BDF8"
            accentTint="#E0F2FE"
            tail="none"
            innerClassName="flex items-center gap-2 px-2.5 py-1"
          >
            <p className="min-w-0 flex-1 font-display text-[11px] font-extrabold text-[#1F2A1E]">
              &ldquo;{welcomeLine}&rdquo;
            </p>
            <button
              type="button"
              onClick={handleKeeperSpeak}
              aria-label="Dengar ucapan Penjaga Zoo"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0284C7] bg-[#FEF08A] text-[#0C4A6E]"
            >
              <Volume2 className="h-3 w-3" />
            </button>
          </CloudSpeechBubble>
        </div>

        {/* Compact slim dock: small player name box + gleaming MULA button */}
        <div className="flex items-center gap-2 rounded-full border-[2.5px] border-[#FEF08A] bg-[#FFFBEB]/92 p-1.5 shadow-[0_5px_0_rgba(120,53,15,0.45),0_12px_24px_rgba(0,0,0,0.34)] backdrop-blur-[2px]">
          <div className="flex h-9 w-[158px] items-center gap-1.5 rounded-full border-2 border-[#38BDF8] bg-white px-2.5 shadow-inner focus-within:border-[#0284C7] sm:h-10 sm:w-[190px]">
            <Smile aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0284C7]" />
            <input
              id="zoo-player-name"
              aria-label="Nama pemain"
              type="text"
              maxLength={18}
              value={playerName}
              onChange={(e) => onChangePlayerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleStartSubmit();
              }}
              placeholder="Nama adik..."
              className="min-w-0 flex-1 bg-transparent font-display text-xs font-extrabold text-[#1F2A1E] placeholder-[#94A3B8] focus:outline-none sm:text-sm"
            />
            {cleanedName && (
              <button
                type="button"
                onClick={() => onChangePlayerName('')}
                aria-label="Padam nama"
                className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <motion.button
            type="button"
            onClick={handleStartSubmit}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            animate={{ boxShadow: ['0 3px 0 #14532D, 0 0 0px rgba(74,222,128,0)', '0 3px 0 #14532D, 0 0 18px rgba(254,240,138,0.85)', '0 3px 0 #14532D, 0 0 0px rgba(74,222,128,0)'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border-2 border-white bg-gradient-to-b from-[#4ADE80] via-[#22C55E] to-[#15803D] px-4 font-display text-xs font-black tracking-wide text-white hover:brightness-105 sm:h-10 sm:px-6 sm:text-sm"
          >
            {/* Subtle glossy sheen sweep on MULA button */}
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-150%', '250%'] }}
              transition={{ duration: 2.1, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-10 -skew-x-25 bg-white/40"
            />
            <span className="relative z-10">MULA</span>
            <ArrowRight className="relative z-10 h-4 w-4 text-white" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
