import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  KeyRound,
  Map as MapIcon,
  ScrollText,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { soundEngine, cleanPlayerName } from '../utils/soundEngine';
import { ZooBookIconButton } from './ZooAnimalBookOverlay';

const HISTORIC_MAP_BG = '/src/assets/images/zoo_menu_historic_map_bg_1797752375096.jpg';
const MISSION_BG_IMAGE = '/src/assets/images/zoo_mission_sad_keeper_nokey_3d_1797753098902.jpg';
const MANUAL_BG_IMAGE = '/src/assets/images/zoo_manual_board_3d_1797753248058.jpg';

const MISSION_POPOUT_LAYERS = [
  {
    id: 'miss-giraffe',
    clip: 'radial-gradient(ellipse 9% 19% at 9% 18%, #000 50%, transparent 100%)',
    origin: '6% 36%',
    animate: { rotate: [0, 2, -1.2, 0], y: [0, -2, 0.5, 0] },
    duration: 4.5,
  },
  {
    id: 'miss-elephant',
    clip: 'radial-gradient(ellipse 9% 14% at 18% 15%, #000 50%, transparent 100%)',
    origin: '18% 24%',
    animate: { y: [0, -3, 0.5, 0], rotate: [0, -1.5, 1.5, 0] },
    duration: 3.8,
  },
  {
    id: 'miss-lion',
    clip: 'radial-gradient(ellipse 9% 15% at 81% 14%, #000 52%, transparent 100%)',
    origin: '81% 24%',
    animate: { y: [0, -2.5, 0], rotate: [0, 1.4, -1.2, 0] },
    duration: 4.1,
  },
  {
    id: 'miss-zebra',
    clip: 'radial-gradient(ellipse 8% 15% at 92% 24%, #000 52%, transparent 100%)',
    origin: '92% 36%',
    animate: { rotate: [0, -2, 1.6, 0], y: [0, -2, 0] },
    duration: 4.7,
  },
  {
    id: 'miss-keeper',
    clip: 'radial-gradient(ellipse 14% 34% at 19% 63%, #000 55%, transparent 100%)',
    origin: '19% 95%',
    animate: { y: [0, -2.2, 0], rotate: [0, -0.8, 0.6, 0] },
    duration: 3.9,
  },
];

const MISSION_TEXT =
  'Hai, si cilik yang berani! Oh tidak! Kunci pintu keluar zoo telah hilang. Bantu penjaga zoo mencarinya supaya semua pengunjung dapat keluar dengan selamat. Terokai tiga kawasan zoo dan selesaikan setiap misi untuk menemui kunci yang hilang. Ayuh, mulakan pengembaraan anda!';

const MANUAL_STEPS = [
  {
    num: 1,
    text: 'Rujuk misi yang perlu kamu selesaikan.',
    highlight: 'misi yang perlu kamu selesaikan',
  },
  {
    num: 2,
    text: 'Perhatikan kesemua haiwan untuk membantu kamu menyelesaikan soalan.',
    highlight: 'kesemua haiwan',
  },
  {
    num: 3,
    text: 'Selesaikan misi dengan lulus ketiga-tiga level pada peta zoo agar kesemua pelawat dapat keluar dalam keadaan baik.',
    highlight: 'lulus ketiga-tiga level pada peta zoo',
  },
];

const MANUAL_FULL_SPEECH = MANUAL_STEPS.map((s) => `${s.num}. ${s.text}`).join(' ');

// Soft drifting cherry-blossom petals & golden sparkles framing the historical map
const PETALS = [
  { left: '8%', delay: 0, dur: 9.5, color: '#FBCFE8' },
  { left: '20%', delay: 2.3, dur: 11, color: '#F9A8D4' },
  { left: '79%', delay: 1.1, dur: 10, color: '#FBCFE8' },
  { left: '91%', delay: 3.6, dur: 10.5, color: '#FEF08A' },
];

function HistoricMapBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#15803D] to-[#0B3A1E] select-none">
      {/* Blurred full-bleed ambient copy so every screen ratio stays seamless */}
      <img
        src={HISTORIC_MAP_BG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-55 blur-2xl"
      />

      {/* Exact uncropped 16:9 historical parchment map & Japanese zoo background */}
      <div
        style={{
          width: 'min(100vw, calc(100dvh * 16 / 9))',
          height: 'min(100dvh, calc(100vw * 9 / 16))',
        }}
        className="relative z-10 overflow-hidden shadow-[0_14px_48px_rgba(0,0,0,0.48)]"
      >
        <img
          src={HISTORIC_MAP_BG}
          alt="Peta bersejarah di hadapan pemandangan zoo mewah bertaman buluh, rumah kaca dan air terjun"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />

        {/* Subtle drifting sakura petals around the bamboo & waterfall zoo scenery */}
        {PETALS.map((p, idx) => (
          <motion.span
            key={`petal-${idx}`}
            aria-hidden="true"
            style={{ left: p.left, top: '-4%', backgroundColor: p.color }}
            animate={{
              y: ['0vh', '106vh'],
              x: [0, idx % 2 === 0 ? 32 : -32, 0],
              rotate: [0, 220, 360],
              opacity: [0, 0.85, 0.75, 0],
            }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute h-3 w-3 rounded-[70%_20%_70%_20%] shadow-sm"
          />
        ))}
      </div>

      {/* Interactive overlay: exact 16:9 parchment alignment on sm+, full-viewport safe layout on portrait phones */}
      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
        <div
          className="relative flex h-full w-full items-center justify-center px-3 pt-16 pb-4 sm:h-[min(100dvh,calc(100vw*9/16))] sm:w-[min(100vw,calc(100dvh*16/9))] sm:p-0"
        >
          <div
            className="pointer-events-auto flex max-h-full w-full flex-col overflow-y-auto sm:absolute sm:inset-auto sm:left-[25.5%] sm:right-[23.5%] sm:top-[14%] sm:bottom-[10.5%] sm:w-auto sm:overflow-visible"
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   1. MENU HUB SLIDE (MANUAL | MISI | PETA)
   ===================================================================== */
interface MenuHubSlideProps {
  playerName: string;
  onSelectManual: () => void;
  onSelectMission: () => void;
  onSelectMap: () => void;
  onBackToIntro: () => void;
  onOpenBook: () => void;
}

export function MenuHubSlide({
  playerName,
  onSelectManual,
  onSelectMission,
  onSelectMap,
  onBackToIntro,
  onOpenBook,
}: MenuHubSlideProps) {
  const cleanedName = cleanPlayerName(playerName || soundEngine.getPlayerName());

  useEffect(() => {
    const t = window.setTimeout(() => {
      soundEngine.speakZookeeper(
        cleanedName
          ? `Hai! Selamat datang ke menu utama! Jom pilih nak buka Manual, Misi, atau Peta!`
          : 'Hai! Selamat datang ke menu utama! Jom pilih nak buka Manual, Misi, atau Peta!'
      );
    }, 300);
    return () => window.clearTimeout(t);
  }, [cleanedName]);

  const menuItems = [
    {
      id: 'manual',
      label: 'MANUAL',
      subtitle: 'Cara Bermain',
      icon: ScrollText,
      image: '/src/assets/images/zoo_manual_board_3d_1797753248058.jpg',
      thumbPosition: '50% 42%',
      ringColor: '#FACC15',
      orbitDotColor: '#FEF08A',
      bg: 'from-[#FEF08A] via-[#FACC15] to-[#D97706]',
      pillBg: '#D97706',
      border: '#92400E',
      shadow: '#78350F',
      textColor: '#FFFFFF',
      spinDuration: 12,
      onClick: onSelectManual,
    },
    {
      id: 'misi',
      label: 'MISI',
      subtitle: 'Kisah Kunci Hilang',
      icon: KeyRound,
      image: '/src/assets/images/real_zoo_exit_key_1797655870603.jpg',
      thumbPosition: '50% 50%',
      ringColor: '#FB923C',
      orbitDotColor: '#FED7AA',
      bg: 'from-[#FB923C] via-[#F97316] to-[#C2410C]',
      pillBg: '#EA580C',
      border: '#7C2D12',
      shadow: '#7C2D12',
      textColor: '#FFFFFF',
      spinDuration: 10,
      onClick: onSelectMission,
    },
    {
      id: 'peta',
      label: 'PETA',
      subtitle: 'Teroka 3 Kawasan',
      icon: MapIcon,
      image: '/src/assets/images/zoo_map_fullscreen_epic_1797661009982.jpg',
      thumbPosition: '50% 50%',
      ringColor: '#4ADE80',
      orbitDotColor: '#BBF7D0',
      bg: 'from-[#4ADE80] via-[#22C55E] to-[#15803D]',
      pillBg: '#15803D',
      border: '#14532D',
      shadow: '#0B3A1E',
      textColor: '#FFFFFF',
      spinDuration: 14,
      onClick: onSelectMap,
    },
  ];

  return (
    <HistoricMapBackdrop>
      {/* Top-right compact Zoo Book helper anchored above the scroll corner */}
      <div className="fixed left-4 top-4 z-30 flex items-center gap-2 sm:left-5 sm:top-5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackToIntro();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-[#15803D]/92 px-3.5 py-2 font-display text-xs font-extrabold text-white shadow-lg hover:bg-[#166534] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Slide 2</span>
        </button>
        <ZooBookIconButton onClick={onOpenBook} />
      </div>

      {/* Main Parchment Scroll Menu Layout */}
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl px-2 py-2 text-center max-sm:border-3 max-sm:border-[#92400E] max-sm:bg-[#FEF3C7]/95 max-sm:p-4 max-sm:shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#B45309]/40 bg-[#FFFBEB]/85 px-3 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#92400E] shadow-sm sm:text-xs"
        >
          <Compass className="h-3.5 w-3.5 text-[#D97706]" />
          <span>Zoo Santuari</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          style={{ textShadow: '0 2px 0 #FEF08A' }}
          className="mt-1 font-display text-3xl font-black tracking-wide text-[#5C2D0C] sm:text-4xl lg:text-5xl"
        >
          MENU UTAMA
        </motion.h1>

        <p className="mt-0.5 font-display text-xs font-bold text-[#78350F] sm:text-sm lg:text-base">
          {cleanedName
            ? `Hai ${cleanedName}! Pilih mana yang ingin dibuka dahulu:`
            : 'Pilih butang bulat di atas peta untuk memulakan pengembaraan:'}
        </p>

        {/* 3 Spinning Circular Photo Medallions matching the Zoo Map level nodes */}
        <div className="mt-4 grid w-full max-w-[600px] grid-cols-3 items-start justify-items-center gap-2 sm:mt-6 sm:gap-6">
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  item.onClick();
                }}
                initial={{ opacity: 0, y: 20, scale: 0.85 }}
                animate={{
                  opacity: 1,
                  y: [0, -6, 0],
                  scale: 1,
                }}
                transition={{
                  opacity: { duration: 0.45, delay: 0.12 + idx * 0.08 },
                  scale: { type: 'spring', stiffness: 220, damping: 16, delay: 0.12 + idx * 0.08 },
                  y: {
                    duration: 3.1 + idx * 0.45,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: idx * 0.35,
                  },
                }}
                whileHover={{ scale: 1.12, y: -8 }}
                whileTap={{ scale: 0.94 }}
                className="group relative flex cursor-pointer flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#92400E]"
              >
                {/* Circular Photo Medallion + Rotating Rings */}
                <div className="relative flex h-20 w-20 items-center justify-center sm:h-28 sm:w-28 lg:h-32 lg:w-32">
                  {/* Outer continuously spinning dashed golden halo ring */}
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: item.spinDuration,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ borderColor: item.ringColor }}
                    className="pointer-events-none absolute -inset-2 rounded-full border-[3.5px] border-dashed opacity-90 shadow-sm"
                  />

                  {/* Counter-rotating sparkle satellite orbit */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: item.spinDuration * 0.8,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="pointer-events-none absolute -inset-2.5"
                  >
                    <span
                      style={{ backgroundColor: item.orbitDotColor }}
                      className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white shadow"
                    />
                    <span
                      style={{ backgroundColor: item.orbitDotColor }}
                      className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-white shadow"
                    />
                  </motion.div>

                  {/* Circular 3D Photo Disc (gently tilts/rotates playfully while staying clear) */}
                  <motion.div
                    animate={{ rotate: [-3.5, 3.5, -3.5] }}
                    transition={{
                      duration: 4.2 + idx * 0.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      borderColor: '#FFFFFF',
                      boxShadow: `0 8px 20px rgba(69,26,3,0.36), 0 0 0 4px ${item.ringColor}88`,
                    }}
                    className="relative h-full w-full overflow-hidden rounded-full border-4 bg-[#FFFBEB] transition-transform duration-300 group-hover:rotate-12"
                  >
                    <img
                      src={item.image}
                      alt={`${item.label} - ${item.subtitle}`}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: item.thumbPosition }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-black/15 via-transparent to-white/30"
                    />
                  </motion.div>

                  {/* Corner Icon Badge */}
                  <span
                    style={{
                      backgroundColor: item.pillBg,
                      borderColor: '#FFFFFF',
                    }}
                    className="absolute -bottom-0.5 -right-0.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-white shadow-md transition-transform group-hover:scale-110 sm:h-9 sm:w-9"
                  >
                    <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </span>
                </div>

                {/* 3D Curved Pill Label matching WindingMapOverlay nodes */}
                <div
                  style={{
                    backgroundColor: item.pillBg,
                    boxShadow: `0 4px 0 ${item.shadow}`,
                    color: item.textColor,
                  }}
                  className="flex flex-col items-center whitespace-nowrap rounded-full border-2 border-white px-3 py-1 text-center shadow-lg transition-transform group-hover:scale-105 sm:px-5 sm:py-1.5"
                >
                  <span className="font-display text-sm font-black leading-none tracking-wide sm:text-base lg:text-lg">
                    {item.label}
                  </span>
                  <span className="mt-0.5 font-display text-[9px] font-bold leading-none opacity-95 sm:text-[10px]">
                    {item.subtitle}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Friendly subtle replay voice chip */}
        <button
          type="button"
          onClick={() =>
            soundEngine.speakZookeeper(
              'Hai! Selamat datang ke menu utama! Jom pilih nak buka Manual, Misi, atau Peta!'
            )
          }
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#B45309]/45 bg-[#FFFBEB]/90 px-3.5 py-1 font-display text-[11px] font-extrabold text-[#78350F] shadow-sm hover:bg-white sm:text-xs"
        >
          <Volume2 className="h-3.5 w-3.5 text-[#D97706]" />
          <span>Dengar Panduan</span>
        </button>
      </div>
    </HistoricMapBackdrop>
  );
}

/* =====================================================================
   2. MISSION SLIDE (MISI -> Unzoomed 16:9 3D Pop-Out Board + Sad Zookeeper)
   ===================================================================== */
interface MissionSlideProps {
  playerName: string;
  onBackToMenu: () => void;
  onStartStory: () => void;
  onOpenMap: () => void;
  onOpenBook: () => void;
}

export function MissionSlide({
  playerName,
  onBackToMenu,
  onStartStory,
  onOpenMap,
  onOpenBook,
}: MissionSlideProps) {
  const cleanedName = cleanPlayerName(playerName || soundEngine.getPlayerName());

  useEffect(() => {
    const t = window.setTimeout(() => {
      soundEngine.speakZookeeper(MISSION_TEXT);
    }, 320);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#15803D] to-[#0B3A1E] select-none">
      {/* Blurred full-bleed ambient copy so every screen ratio stays seamless without zooming in */}
      <img
        src={MISSION_BG_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-55 blur-2xl"
      />

      {/* Top navigation pills */}
      <div className="fixed left-4 top-4 z-30 flex items-center gap-2 sm:left-5 sm:top-5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackToMenu();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-[#FFFBEB]/95 px-3.5 py-2 font-display text-xs font-extrabold text-[#78350F] shadow-lg hover:bg-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#D97706]" />
          <span>Menu</span>
        </button>
        <ZooBookIconButton onClick={onOpenBook} />
      </div>

      {/* Exact unzoomed 16:9 3D pop-out stage — 100% of board, animals, and sad zookeeper fit comfortably */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: 'min(100vw, calc(100dvh * 16 / 9))',
          height: 'min(100dvh, calc(100vw * 9 / 16))',
        }}
        className="relative z-10 overflow-hidden shadow-[0_14px_48px_rgba(0,0,0,0.48)] max-sm:mb-auto max-sm:mt-16"
      >
        <img
          src={MISSION_BG_IMAGE}
          alt="Papan tanda MISI ANDA 3D pop-out bersama haiwan zoo dan penjaga zoo berwajah sedih memegang gelang kunci kosong"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />

        {/* Living 3D pop-out subtle animation layers on giraffe, elephant, lion, zebra & sad zookeeper */}
        {MISSION_POPOUT_LAYERS.map((layer) => (
          <motion.img
            key={layer.id}
            src={MISSION_BG_IMAGE}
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
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        ))}
      </motion.div>

      {/* Crisp interactive Malay mission text: aligned inside parchment on sm+, safe floating card below artwork on mobile */}
      <div className="pointer-events-none fixed inset-0 z-20 flex items-end justify-center pb-4 sm:items-center sm:pb-0">
        <div className="relative flex w-full items-end justify-center px-3 sm:h-[min(100dvh,calc(100vw*9/16))] sm:w-[min(100vw,calc(100dvh*16/9))] sm:items-center sm:p-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="pointer-events-auto flex max-h-[62dvh] w-full flex-col items-center justify-between overflow-y-auto rounded-2xl border-3 border-[#92400E] bg-[#FEF3C7]/96 p-3.5 text-center shadow-2xl sm:absolute sm:left-[36.5%] sm:right-[16.5%] sm:top-[27.5%] sm:bottom-[18.5%] sm:max-h-none sm:w-auto sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
          >
            <div className="my-auto flex flex-col items-center gap-2 sm:gap-2.5">
              <h2 className="font-display text-lg font-black leading-tight text-[#1E293B] sm:text-xl md:text-2xl lg:text-[27px]">
                {cleanedName
                  ? `Hai ${cleanedName}, si cilik yang berani!`
                  : 'Hai, si cilik yang berani!'}
              </h2>

              <p className="font-display text-sm font-extrabold leading-snug text-[#1E293B] sm:text-sm md:text-base lg:text-[18.5px]">
                Oh tidak!{' '}
                <span className="text-[#DC2626]">Kunci pintu keluar zoo</span> telah hilang.
                Bantu penjaga zoo mencarinya supaya semua pengunjung dapat keluar dengan selamat.
              </p>

              <p className="font-display text-sm font-extrabold leading-snug text-[#1E293B] sm:text-sm md:text-base lg:text-[18.5px]">
                Terokai{' '}
                <span className="text-[#DC2626]">tiga kawasan zoo</span> dan selesaikan
                setiap misi untuk menemui kunci yang hilang.
              </p>
            </div>

            {/* Compact interactive action bar right above "Ayuh, mulakan pengembaraan anda!" */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-3 sm:gap-2.5 sm:pt-1">
              <button
                type="button"
                onClick={() => soundEngine.speakZookeeper(MISSION_TEXT)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#D97706] bg-[#FFFBEB] px-3 py-1.5 font-display text-xs font-extrabold text-[#92400E] shadow-sm hover:bg-[#FEF3C7] sm:px-3.5 sm:py-1.5"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Dengar</span>
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  soundEngine.playTap();
                  onStartStory();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] px-4 py-1.5 font-display text-xs font-black text-white shadow-[0_3px_0_#7C2D12] hover:brightness-105 sm:px-5 sm:py-1.5 sm:text-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FEF08A]" />
                <span>MULA MISI!</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onOpenMap();
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#15803D] bg-[#DCFCE7] px-3 py-1.5 font-display text-xs font-extrabold text-[#14532D] shadow-sm hover:bg-[#BBF7D0] sm:px-3.5 sm:py-1.5"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Peta</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   3. MANUAL SLIDE (MANUAL -> Unzoomed 16:9 3D Pop-Out Board + Guide)
   ===================================================================== */
interface ManualSlideProps {
  playerName: string;
  onBackToMenu: () => void;
  onOpenMission: () => void;
  onOpenMap: () => void;
  onOpenBook: () => void;
}

export function ManualSlide({
  playerName,
  onBackToMenu,
  onOpenMission,
  onOpenMap,
  onOpenBook,
}: ManualSlideProps) {
  const cleanedName = cleanPlayerName(playerName || soundEngine.getPlayerName());

  useEffect(() => {
    const t = window.setTimeout(() => {
      soundEngine.speakZookeeper(MANUAL_FULL_SPEECH);
    }, 320);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#38BDF8] via-[#15803D] to-[#0B3A1E] select-none">
      {/* Blurred ambient backdrop so every viewport fits seamlessly with zero zoom-in */}
      <img
        src={MANUAL_BG_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-55 blur-2xl"
      />

      {/* Top navigation pills */}
      <div className="fixed left-4 top-4 z-30 flex items-center gap-2 sm:left-5 sm:top-5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackToMenu();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-[#FFFBEB]/95 px-3.5 py-2 font-display text-xs font-extrabold text-[#78350F] shadow-lg hover:bg-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#D97706]" />
          <span>Menu</span>
        </button>
        <ZooBookIconButton onClick={onOpenBook} />
      </div>

      {/* Exact unzoomed 16:9 3D pop-out stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: 'min(100vw, calc(100dvh * 16 / 9))',
          height: 'min(100dvh, calc(100vw * 9 / 16))',
        }}
        className="relative z-10 overflow-hidden shadow-[0_14px_48px_rgba(0,0,0,0.48)] max-sm:mb-auto max-sm:mt-16"
      >
        <img
          src={MANUAL_BG_IMAGE}
          alt="Papan tanda MANUAL PERMAINAN 3D pop-out bersama haiwan zoo dan penjaga zoo tersenyum memberi panduan"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />

        {/* Living 3D pop-out subtle animation layers on giraffe, elephant, lion, zebra & zookeeper */}
        {MISSION_POPOUT_LAYERS.map((layer) => (
          <motion.img
            key={`man-${layer.id}`}
            src={MANUAL_BG_IMAGE}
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
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        ))}
      </motion.div>

      {/* Crisp interactive Manual text: aligned inside parchment on sm+, safe floating card below artwork on mobile */}
      <div className="pointer-events-none fixed inset-0 z-20 flex items-end justify-center pb-4 sm:items-center sm:pb-0">
        <div className="relative flex w-full items-end justify-center px-3 sm:h-[min(100dvh,calc(100vw*9/16))] sm:w-[min(100vw,calc(100dvh*16/9))] sm:items-center sm:p-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="pointer-events-auto flex max-h-[62dvh] w-full flex-col items-center justify-between overflow-y-auto rounded-2xl border-3 border-[#92400E] bg-[#FEF3C7]/96 p-3.5 text-left shadow-2xl sm:absolute sm:left-[37.5%] sm:right-[16%] sm:top-[26%] sm:bottom-[18.5%] sm:max-h-none sm:w-auto sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
          >
            <div className="my-auto flex w-full flex-col gap-2 sm:gap-2.5">
              {cleanedName && (
                <p className="text-center font-display text-xs font-black text-[#92400E] sm:text-sm md:text-base">
                  Panduan untuk {cleanedName}:
                </p>
              )}

              <div className="flex w-full items-start gap-2.5 rounded-xl border-2 border-[#D97706]/35 bg-[#FFFBEB]/75 px-3 py-1.5 shadow-sm sm:gap-3 sm:px-3.5 sm:py-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#F59E0B] font-display text-xs font-black text-white shadow sm:h-7 sm:w-7 sm:text-sm">
                  1
                </span>
                <p className="font-display text-xs font-extrabold leading-snug text-[#1E293B] sm:text-sm md:text-[15.5px] lg:text-[17px]">
                  Rujuk <span className="text-[#DC2626]">misi</span> yang perlu kamu selesaikan.
                </p>
              </div>

              <div className="flex w-full items-start gap-2.5 rounded-xl border-2 border-[#D97706]/35 bg-[#FFFBEB]/75 px-3 py-1.5 shadow-sm sm:gap-3 sm:px-3.5 sm:py-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#15803D] font-display text-xs font-black text-white shadow sm:h-7 sm:w-7 sm:text-sm">
                  2
                </span>
                <p className="font-display text-xs font-extrabold leading-snug text-[#1E293B] sm:text-sm md:text-[15.5px] lg:text-[17px]">
                  Perhatikan <span className="text-[#15803D]">kesemua haiwan</span> untuk membantu
                  kamu menyelesaikan soalan.
                </p>
              </div>

              <div className="flex w-full items-start gap-2.5 rounded-xl border-2 border-[#D97706]/35 bg-[#FFFBEB]/75 px-3 py-1.5 shadow-sm sm:gap-3 sm:px-3.5 sm:py-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#EA580C] font-display text-xs font-black text-white shadow sm:h-7 sm:w-7 sm:text-sm">
                  3
                </span>
                <p className="font-display text-xs font-extrabold leading-snug text-[#1E293B] sm:text-sm md:text-[15.5px] lg:text-[17px]">
                  Selesaikan misi dengan{' '}
                  <span className="text-[#DC2626]">lulus ketiga-tiga level pada peta zoo</span> agar
                  kesemua pelawat dapat keluar dalam keadaan baik.
                </p>
              </div>
            </div>

            {/* Compact interactive action bar right above bottom plank */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-3 sm:gap-2.5 sm:pt-1">
              <button
                type="button"
                onClick={() => soundEngine.speakZookeeper(MANUAL_FULL_SPEECH)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#D97706] bg-[#FFFBEB] px-3 py-1.5 font-display text-xs font-extrabold text-[#92400E] shadow-sm hover:bg-[#FEF3C7] sm:px-3.5 sm:py-1.5"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Dengar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onOpenMission();
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#EA580C] bg-[#FFEDD5] px-3 py-1.5 font-display text-xs font-extrabold text-[#9A3412] shadow-sm hover:bg-[#FED7AA] sm:px-3.5 sm:py-1.5"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Misi</span>
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  soundEngine.playTap();
                  onOpenMap();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-b from-[#4ADE80] via-[#22C55E] to-[#15803D] px-4 py-1.5 font-display text-xs font-black text-white shadow-[0_3px_0_#14532D] hover:brightness-105 sm:px-5 sm:py-1.5 sm:text-sm"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>LIHAT PETA ZOO</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
