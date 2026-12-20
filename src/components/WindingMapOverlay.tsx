import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  KeyRound,
  Flag,
  MapPin,
  ArrowLeft,
  Sparkles,
  Home,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { ZooAmbientLayer } from './ZooAmbientLayer';
import { ZooBookIconButton } from './ZooAnimalBookOverlay';

export type MapTargetMode = 'ZONE_1' | 'ZONE_2' | 'ZONE_3' | 'EXIT';

interface WindingMapOverlayProps {
  clearedZones: Record<string, boolean>;
  onBackToStory: () => void;
  onOpenMenu?: () => void;
  onSelectMode: (target: MapTargetMode) => void;
  onOpenBook?: () => void;
}

const WINDING_MAP_BG = '/src/assets/images/zoo_map_fullscreen_epic_1797661009982.jpg';

const LEVEL_NODES = [
  {
    level: 1,
    mode: 'ZONE_1' as const,
    title: 'Level 1',
    subtitle: 'Beri Makan',
    image: '/src/assets/images/l1_happy_gajah_1797690456496.jpg',
    thumbPosition: '50% 44%',
    x: 28,
    y: 34,
    accent: '#15803D',
    shadow: '#0B3A1E',
  },
  {
    level: 2,
    mode: 'ZONE_2' as const,
    title: 'Level 2',
    subtitle: 'Puzzle Haiwan',
    image: '/src/assets/images/puz_3d_gajah_1797689700331.jpg',
    thumbPosition: '46% 48%',
    x: 59,
    y: 67,
    accent: '#0284C7',
    shadow: '#075985',
  },
  {
    level: 3,
    mode: 'ZONE_3' as const,
    title: 'Level 3',
    subtitle: 'Teropong Zoo',
    image: '/src/assets/images/l3_hunt_harimau_1797695210923.jpg',
    thumbPosition: '41% 52%',
    x: 82,
    y: 34,
    accent: '#D97706',
    shadow: '#92400E',
  },
];

// True natural animal life right on top of the aerial 3D zoo map!
const MAP_ANIMAL_MOTIONS = [
  {
    id: 'map-horses',
    clip: 'radial-gradient(ellipse 9% 7% at 18% 26%, #000 52%, transparent 100%)',
    origin: '18% 28%',
    animate: { x: [0, 5, 0, -4, 0], y: [0, -1, 0] },
    duration: 5.0,
  },
  {
    id: 'map-deer',
    clip: 'radial-gradient(ellipse 8% 7% at 38% 30%, #000 52%, transparent 100%)',
    origin: '38% 34%',
    animate: { rotate: [0, 1.8, -0.8, 1.4, 0], y: [0, 1.5, 0] },
    duration: 4.4,
  },
  {
    id: 'map-bunnies',
    clip: 'radial-gradient(ellipse 7% 6% at 19% 46%, #000 52%, transparent 100%)',
    origin: '19% 48%',
    animate: { y: [0, -3.5, 0, -2, 0] },
    duration: 2.8,
  },
  {
    id: 'map-elephant',
    clip: 'radial-gradient(ellipse 8% 7% at 59% 65%, #000 52%, transparent 100%)',
    origin: '59% 69%',
    animate: { rotate: [0, -2.2, 1.8, 0], y: [0, -1.5, 0] },
    duration: 4.6,
  },
  {
    id: 'map-tiger-sleep',
    clip: 'radial-gradient(ellipse 6% 5% at 83% 31%, #000 52%, transparent 100%)',
    origin: '83% 34%',
    animate: { scaleY: [1, 1.045, 1] },
    duration: 4.2,
  },
];

const EXIT_NODE = {
  mode: 'EXIT' as const,
  title: 'Pintu Keluar',
  subtitle: 'Zoo',
  image: '/src/assets/images/real_zoo_exit_key_1797655870603.jpg',
  x: 89,
  y: 82,
};

export function WindingMapOverlay({
  clearedZones,
  onBackToStory,
  onOpenMenu,
  onSelectMode,
  onOpenBook,
}: WindingMapOverlayProps) {
  const [lockedHint, setLockedHint] = useState<string | null>(null);
  const [shakeTarget, setShakeTarget] = useState<string | null>(null);

  const completedCount =
    (clearedZones.ZONE_1 ? 1 : 0) +
    (clearedZones.ZONE_2 ? 1 : 0) +
    (clearedZones.ZONE_3 ? 1 : 0);

  // Strict progressive locking: ONLY Level 1 clickable first!
  const isZoneUnlocked = (level: number) => {
    if (level === 1) return true;
    if (level === 2) return Boolean(clearedZones.ZONE_1);
    if (level === 3) return Boolean(clearedZones.ZONE_2);
    return false;
  };

  const exitUnlocked = completedCount === 3;

  const activeLevel = !clearedZones.ZONE_1
    ? 1
    : !clearedZones.ZONE_2
      ? 2
      : !clearedZones.ZONE_3
        ? 3
        : 4;

  const mapPromptText =
    completedCount === 0
      ? 'Ini peta pengembaraan zoo! Jom tekan Level satu untuk mula mencari kunci!'
      : completedCount === 1
        ? 'Wah, Level satu dah siap! Sekarang jom tekan Level dua kat peta ni!'
        : completedCount === 2
          ? 'Hebat lah! Tinggal satu lagi, jom tekan Level tiga kat peta ni!'
          : 'Yeay! Semua tiga level dah siap! Jom tekan Pintu Keluar untuk buka pintu pagar zoo!';

  useEffect(() => {
    const t = window.setTimeout(() => {
      soundEngine.speakZookeeper(mapPromptText);
    }, 340);
    return () => window.clearTimeout(t);
  }, [mapPromptText]);

  const notifyLocked = (key: string, message: string) => {
    soundEngine.playWrong();
    soundEngine.speakZookeeper(message);
    setShakeTarget(key);
    setLockedHint(message);
    window.setTimeout(() => setShakeTarget((cur) => (cur === key ? null : cur)), 420);
    window.setTimeout(() => setLockedHint((cur) => (cur === message ? null : cur)), 3200);
  };

  // Winding golden stone path matching the exact S-curve of the aerial 3D zoo map
  const fullPath =
    'M 160 448 C 195 360, 220 260, 280 192 C 360 155, 435 235, 470 300 C 505 365, 535 405, 590 378 C 665 340, 715 215, 820 192 C 885 215, 915 350, 890 462';

  return (
    <div className="fixed inset-0 z-20 h-dvh w-screen overflow-hidden bg-[#14532D]">
      {/* Full-Screen Edge-to-Edge 3D Realistic Aerial Zoo Park Map */}
      <motion.img
        src={WINDING_MAP_BG}
        alt="Peta pengembaraan zoo 3D bengkang-bengkok dari pintu masuk ke tiga level hingga pintu keluar"
        referrerPolicy="no-referrer"
        initial={{ scale: 1.06 }}
        animate={{ scale: [1, 1.028, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Natural animal movement patches directly over the map habitats */}
      {MAP_ANIMAL_MOTIONS.map((m) => (
        <motion.img
          key={m.id}
          src={WINDING_MAP_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          animate={m.animate}
          transition={{ duration: m.duration, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            maskImage: m.clip,
            WebkitMaskImage: m.clip,
            transformOrigin: m.origin,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
      ))}

      {/* Live ripples in the elephant lagoon right on the map */}
      {[0, 1.3].map((delay, i) => (
        <motion.span
          key={`map-lagoon-ripple-${i}`}
          aria-hidden="true"
          style={{ left: '59%', top: '69%' }}
          animate={{ scale: [0.5, 2.2], opacity: [0.55, 0] }}
          transition={{ duration: 2.8, delay, repeat: Infinity, ease: 'easeOut' }}
          className="pointer-events-none absolute h-6 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80"
        />
      ))}

      {/* Subtle sunlit top/bottom edge scrims for legible floating controls */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/30 via-black/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-black/42 via-transparent to-transparent"
      />

      {/* Natural fluttering butterflies & gentle swaying corner foliage */}
      <ZooAmbientLayer hasWater />

      {/* Animated Golden Dashed Winding Path connecting Entrance -> L1 -> L2 -> L3 -> Exit */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 562"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      >
        <path
          d={fullPath}
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d={fullPath}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="6.5"
          strokeDasharray="16 12"
          strokeLinecap="round"
          animate={{ strokeDashoffset: [0, -56] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Minimal Floating Top Rim (no box card!) — leaves top-right clear for Muzik & Suara */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-3 sm:p-4 sm:pr-44">
        <div className="flex items-center gap-2">
          {onOpenMenu && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenMenu();
              }}
              className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#15803D]/92 px-3.5 py-2 font-display text-xs font-bold text-white shadow-lg hover:bg-[#166534] sm:text-sm"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onBackToStory();
            }}
            className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFDF5]/88 px-3.5 py-2 font-display text-xs font-bold text-[#1F2A1E] shadow-lg backdrop-blur-sm hover:bg-white sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#15803D]" />
            <span>Slide 2</span>
          </button>
          {onOpenBook && <ZooBookIconButton onClick={onOpenBook} />}
        </div>

        <h1 className="title-3d hidden truncate text-center text-2xl text-[#FDE047] md:block lg:text-4xl">
          Peta Pengembaraan Zoo!
        </h1>

        <div className="flex items-center gap-2 max-sm:mr-14">
          <button
            type="button"
            onClick={() => soundEngine.speakZookeeper(mapPromptText)}
            aria-label="Dengar panduan peta zoo"
            title="Dengar panduan peta zoo"
            className="pointer-events-auto flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-white/90 bg-[#FEF08A] text-[#92400E] shadow-lg hover:bg-[#FDE047]"
          >
            <Volume2 className="h-4 w-4" />
          </button>

          <div className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFBEB]/90 px-3.5 py-2 font-display text-xs font-bold text-[#92400E] shadow-lg backdrop-blur-sm tabular-nums sm:text-sm">
            <KeyRound className="h-4 w-4 text-[#D97706]" />
            <span>{completedCount} / 3 Kunci</span>
          </div>
        </div>
      </div>

      {/* Friendly Locked Notification Floating Right in Open Sky */}
      <AnimatePresence>
        {lockedHint && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className="pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 px-4 sm:top-20"
          >
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border-3 border-[#FDE047] bg-[#1F2A1E]/92 px-5 py-2 font-display text-xs font-bold text-white shadow-2xl sm:text-sm">
              <Lock className="h-4 w-4 shrink-0 text-[#FDE047]" />
              <span>{lockedHint}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Start Pin: Pintu Masuk (bottom-left wooden archway) */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ left: '16%', top: '80%' }}
        className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-3 border-white bg-[#15803D] text-white shadow-[0_4px_0_#0B3A1E] sm:h-11 sm:w-11">
            <MapPin className="h-5 w-5" />
          </div>
          <span className="whitespace-nowrap rounded-full border-2 border-white bg-[#15803D] px-2.5 py-0.5 font-display text-[10px] font-bold text-white shadow sm:text-xs">
            Mula · Masuk
          </span>
        </div>
      </motion.div>

      {/* Interactive Real-Photo Level Pins (ONLY Level 1 unlocked initially!) */}
      {LEVEL_NODES.map((node) => {
        const unlocked = isZoneUnlocked(node.level);
        const done = Boolean(clearedZones[node.mode]);
        const isCurrent = activeLevel === node.level && unlocked && !done;
        const isShaking = shakeTarget === node.mode;

        return (
          <motion.button
            key={node.mode}
            type="button"
            aria-disabled={!unlocked}
            onClick={() => {
              if (!unlocked) {
                notifyLocked(
                  node.mode,
                  `Siapkan Level ${node.level - 1} dahulu untuk membuka Level ${node.level}!`
                );
                return;
              }
              soundEngine.playTap();
              onSelectMode(node.mode);
            }}
            animate={
              isShaking
                ? { x: [0, -8, 8, -6, 6, 0] }
                : isCurrent
                  ? { y: [0, -10, 0], scale: [1, 1.08, 1] }
                  : { y: [0, -3, 0] }
            }
            transition={{
              duration: isShaking ? 0.35 : isCurrent ? 1.8 : 3.2 + node.level * 0.3,
              repeat: isShaking ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            whileHover={unlocked ? { scale: 1.12 } : undefined}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
              unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
            }`}
          >
            {isCurrent && (
              <span className="mb-0.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-white bg-[#DC2626] px-3 py-0.5 font-display text-[10px] font-bold text-[#FEF08A] shadow-md sm:text-xs">
                <Sparkles className="h-3 w-3" />
                <span>MULA SINI!</span>
              </span>
            )}

            <div
              className={`relative h-16 w-16 overflow-hidden rounded-full border-4 shadow-[0_8px_24px_rgba(0,0,0,0.42)] sm:h-22 sm:w-22 lg:h-24 lg:w-24 ${
                done
                  ? 'border-[#22C55E] ring-4 ring-[#22C55E]/50'
                  : isCurrent
                    ? 'border-[#FDE047] ring-4 ring-[#F59E0B]/75'
                    : unlocked
                      ? 'border-white ring-2 ring-[#F59E0B]/45'
                      : 'border-[#CBD5E1] brightness-70 grayscale'
              }`}
            >
              <img
                src={node.image}
                alt={`${node.title} ${node.subtitle}`}
                referrerPolicy="no-referrer"
                style={{ objectPosition: node.thumbPosition }}
                className="h-full w-full object-cover"
              />
              {!unlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Lock className="h-6 w-6 text-white drop-shadow sm:h-8 sm:w-8" />
                </div>
              )}
              {done && (
                <div className="absolute bottom-0.5 right-0.5 rounded-full bg-white p-0.5 text-[#15803D] shadow">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              )}
            </div>

            <div
              style={{
                backgroundColor: done ? '#15803D' : unlocked ? node.accent : '#475569',
                boxShadow: `0 4px 0 ${done ? '#0B3A1E' : unlocked ? node.shadow : '#334155'}`,
              }}
              className="flex flex-col items-center whitespace-nowrap rounded-full border-2 border-white px-3.5 py-1 text-center text-white shadow-lg"
            >
              <span className="font-display text-xs font-bold leading-none sm:text-sm">
                {node.title}
              </span>
              <span className="mt-0.5 font-display text-[9px] font-semibold leading-none opacity-95 sm:text-[10px]">
                {unlocked ? node.subtitle : 'Terkunci'}
              </span>
            </div>
          </motion.button>
        );
      })}

      {/* Final Exit Gate Node (bottom-right golden gate) */}
      <motion.button
        type="button"
        aria-disabled={!exitUnlocked}
        onClick={() => {
          if (!exitUnlocked) {
            notifyLocked(
              'EXIT',
              'Lengkapkan Level 1, 2 dan 3 dahulu untuk membuka Pintu Keluar Zoo!'
            );
            return;
          }
          soundEngine.playFanfare();
          onSelectMode(EXIT_NODE.mode);
        }}
        animate={
          shakeTarget === 'EXIT'
            ? { x: [0, -8, 8, -6, 6, 0] }
            : exitUnlocked
              ? { y: [0, -10, 0], scale: [1, 1.07, 1] }
              : { y: [0, -3, 0] }
        }
        transition={{
          duration: shakeTarget === 'EXIT' ? 0.35 : 2.1,
          repeat: shakeTarget === 'EXIT' ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        whileHover={exitUnlocked ? { scale: 1.1 } : undefined}
        style={{ left: `${EXIT_NODE.x}%`, top: `${EXIT_NODE.y}%` }}
        className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 ${
          exitUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
        }`}
      >
        <div
          className={`relative h-14 w-14 overflow-hidden rounded-full border-4 shadow-[0_8px_22px_rgba(0,0,0,0.42)] sm:h-18 sm:w-18 ${
            exitUnlocked
              ? 'border-[#FDE047] ring-4 ring-[#F59E0B]/70'
              : 'border-[#CBD5E1] brightness-70 grayscale'
          }`}
        >
          <img
            src={EXIT_NODE.image}
            alt="Pintu Keluar Zoo dan Kunci Emas"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          {!exitUnlocked && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <Lock className="h-5 w-5 text-white sm:h-7 sm:w-7" />
            </div>
          )}
        </div>

        <div
          className={`flex flex-col items-center whitespace-nowrap rounded-full border-2 border-white px-3 py-0.5 text-center text-white shadow-lg ${
            exitUnlocked
              ? 'bg-[#B45309] shadow-[0_4px_0_#78350F]'
              : 'bg-[#475569] shadow-[0_4px_0_#334155]'
          }`}
        >
          <span className="inline-flex items-center gap-1 font-display text-[10px] font-bold leading-none sm:text-xs">
            <Flag className="h-3 w-3" />
            <span>{EXIT_NODE.title}</span>
          </span>
        </div>
      </motion.button>

      {/* Ultra-slim Floating Bottom Level Dock (stays centered between Entrance & Exit gates) */}
      <div className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-2 border-white/80 bg-black/35 px-2 py-1.5 shadow-xl backdrop-blur-md sm:bottom-4 sm:gap-2 sm:px-3">
        {LEVEL_NODES.map((node) => {
          const unlocked = isZoneUnlocked(node.level);
          const done = Boolean(clearedZones[node.mode]);
          return (
            <button
              key={node.mode}
              type="button"
              aria-disabled={!unlocked}
              onClick={() => {
                if (!unlocked) {
                  notifyLocked(
                    node.mode,
                    `Siapkan Level ${node.level - 1} dahulu untuk membuka Level ${node.level}!`
                  );
                  return;
                }
                soundEngine.playTap();
                onSelectMode(node.mode);
              }}
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 font-display text-[11px] font-bold transition-transform sm:px-4 sm:text-xs ${
                done
                  ? 'border border-[#86EFAC] bg-[#15803D] text-white'
                  : unlocked
                    ? 'btn-3d-yellow cursor-pointer'
                    : 'cursor-not-allowed bg-white/20 text-white/75'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : unlocked ? (
                <KeyRound className="h-3.5 w-3.5 text-[#B45309]" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>{node.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
