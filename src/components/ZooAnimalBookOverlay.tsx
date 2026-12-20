import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export interface ZooBookAnimal {
  number: number;
  id: string;
  name: string;
  habitat: string;
  fact: string;
  image: string;
  thumbPosition: string;
  accent: string;
  shadow: string;
  bgTint: string;
  paperTint: string;
}

// 10 animals — 1 animal per pop-up book spread ("helaian")!
export const ZOO_BOOK_ANIMALS: ZooBookAnimal[] = [
  {
    number: 1,
    id: 'kuda',
    name: 'Kuda',
    habitat: 'Kandang Padang Rumput',
    fact: 'Kuda suka berlari laju dan makan rumput hijau yang segar.',
    image: '/src/assets/images/l1_3d_kuda_1797662364663.jpg',
    thumbPosition: '52% 48%',
    accent: '#9A3412',
    shadow: '#5C1D07',
    bgTint: '#FFF7ED',
    paperTint: '#FFEDD5',
  },
  {
    number: 2,
    id: 'rusa',
    name: 'Rusa',
    habitat: 'Taman Rumput & Anak Sungai',
    fact: 'Rusa ada tanduk yang cantik dan badan yang berbintik comel.',
    image: '/src/assets/images/l1_3d_rusa_1797662365945.jpg',
    thumbPosition: '66% 58%',
    accent: '#B45309',
    shadow: '#78350F',
    bgTint: '#FFFBEB',
    paperTint: '#FEF3C7',
  },
  {
    number: 3,
    id: 'arnab',
    name: 'Arnab',
    habitat: 'Taman Bunga & Lobak',
    fact: 'Arnab mempunyai telinga panjang dan sangat suka makan lobak merah.',
    image: '/src/assets/images/l1_3d_arnab_1797662367971.jpg',
    thumbPosition: '50% 62%',
    accent: '#15803D',
    shadow: '#0B3A1E',
    bgTint: '#F0FDF4',
    paperTint: '#DCFCE7',
  },
  {
    number: 4,
    id: 'gajah',
    name: 'Gajah',
    habitat: 'Kolam Sanctuary Gajah',
    fact: 'Gajah ialah haiwan besar berbelalai panjang yang suka bermain air.',
    image: '/src/assets/images/l1_3d_gajah_1797662369144.jpg',
    thumbPosition: '65% 56%',
    accent: '#0284C7',
    shadow: '#075985',
    bgTint: '#F0F9FF',
    paperTint: '#E0F2FE',
  },
  {
    number: 5,
    id: 'harimau',
    name: 'Harimau',
    habitat: 'Bukit Batu & Lembah Buluh',
    fact: 'Harimau mempunyai bulu berbelang oren dan hitam yang gagah.',
    image: '/src/assets/images/l3_3d_harimau_perch_1797666491880.jpg',
    thumbPosition: '54% 44%',
    accent: '#C2410C',
    shadow: '#7C2D12',
    bgTint: '#FFF7ED',
    paperTint: '#FFEDD5',
  },
  {
    number: 6,
    id: 'singa',
    name: 'Singa',
    habitat: 'Kandang Batu Savana',
    fact: 'Singa dikenali sebagai raja hutan dengan suara ngauman yang kuat.',
    image: '/src/assets/images/book_3d_singa_1797668699172.jpg',
    thumbPosition: '50% 44%',
    accent: '#D97706',
    shadow: '#92400E',
    bgTint: '#FEFCE8',
    paperTint: '#FEF9C3',
  },
  {
    number: 7,
    id: 'zirafah',
    name: 'Zirafah',
    habitat: 'Taman Pokok Akasia',
    fact: 'Zirafah ada leher paling panjang untuk makan daun di pokok tinggi.',
    image: '/src/assets/images/book_3d_zirafah_1797668698689.jpg',
    thumbPosition: '50% 42%',
    accent: '#A16207',
    shadow: '#713F12',
    bgTint: '#FEFCE8',
    paperTint: '#FEF08A',
  },
  {
    number: 8,
    id: 'monyet',
    name: 'Monyet',
    habitat: 'Hutan Tali & Air Terjun',
    fact: 'Monyet pandai memanjat pokok dan suka bergayut dengan ceria.',
    image: '/src/assets/images/book_3d_monyet_1797668699028.jpg',
    thumbPosition: '50% 50%',
    accent: '#7C2D12',
    shadow: '#431407',
    bgTint: '#FFF7ED',
    paperTint: '#FED7AA',
  },
  {
    number: 9,
    id: 'kuda_belang',
    name: 'Kuda Belang',
    habitat: 'Padang Pagar Savana',
    fact: 'Kuda belang mempunyai corak belang hitam dan putih yang unik.',
    image: '/src/assets/images/book_3d_kuda_belang_1797668700881.jpg',
    thumbPosition: '50% 44%',
    accent: '#334155',
    shadow: '#0F172A',
    bgTint: '#F8FAFC',
    paperTint: '#E2E8F0',
  },
  {
    number: 10,
    id: 'buaya',
    name: 'Buaya',
    habitat: 'Lagun & Batu Reptilia',
    fact: 'Buaya suka berenang perlahan di dalam sungai dan berjemur di atas batu.',
    image: '/src/assets/images/book_3d_buaya_1797668700857.jpg',
    thumbPosition: '46% 58%',
    accent: '#0F766E',
    shadow: '#134E4A',
    bgTint: '#F0FDFA',
    paperTint: '#CCFBF1',
  },
];

/**
 * Illustrated storybook button shown consistently in the top area of Map & Levels 1-3.
 */
export function ZooBookIconButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={() => {
        soundEngine.playTap();
        onClick();
      }}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.94 }}
      title="Buku Pop-Up Haiwan Zoo"
      aria-label="Buka Buku Pop-Up Haiwan Zoo"
      className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#D97706] px-2.5 py-1.5 font-display text-xs font-extrabold text-[#451A03] shadow-[0_4px_0_#92400E,0_8px_18px_rgba(0,0,0,0.3)] hover:brightness-105 sm:px-3.5 sm:py-2 sm:text-sm"
    >
      <BookOpen className="h-4 w-4 shrink-0 text-[#451A03] sm:h-4.5 sm:w-4.5" />
      <span className="hidden sm:inline">Buku Haiwan</span>
    </motion.button>
  );
}

interface ZooAnimalBookOverlayProps {
  onClose: () => void;
  closeLabel?: string;
}

export function ZooAnimalBookOverlay({
  onClose,
  closeLabel = 'KEMBALI KE PETA',
}: ZooAnimalBookOverlayProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [popBounce, setPopBounce] = useState(0);

  const animal = ZOO_BOOK_ANIMALS[pageIndex];
  const isFirst = pageIndex === 0;
  const isLast = pageIndex === ZOO_BOOK_ANIMALS.length - 1;

  // Speak short warm greeting when book opens
  useEffect(() => {
    const first = ZOO_BOOK_ANIMALS[0];
    const t = window.setTimeout(() => {
      soundEngine.speakThenPlayAnimal(
        `Ini buku pop-up zoo! Helaian satu: ${first.name}. ${first.fact}`,
        first.id
      );
    }, 320);
    return () => window.clearTimeout(t);
  }, []);

  const announceAnimal = (target: ZooBookAnimal) => {
    soundEngine.speakThenPlayAnimal(`${target.name}. ${target.fact}`, target.id);
  };

  const goToPage = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(ZOO_BOOK_ANIMALS.length - 1, targetIdx));
    if (clamped === pageIndex) {
      setPopBounce((b) => b + 1);
      announceAnimal(ZOO_BOOK_ANIMALS[clamped]);
      return;
    }
    soundEngine.playTap();
    setDirection(clamped > pageIndex ? 1 : -1);
    setPageIndex(clamped);
    const nextAnimal = ZOO_BOOK_ANIMALS[clamped];
    window.setTimeout(() => announceAnimal(nextAnimal), 260);
  };

  const handlePrev = () => {
    if (!isFirst) goToPage(pageIndex - 1);
  };

  const handleNext = () => {
    if (!isLast) goToPage(pageIndex + 1);
  };

  const handlePopTap = () => {
    soundEngine.playTap();
    setPopBounce((b) => b + 1);
    announceAnimal(animal);
  };

  return (
    <div className="fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-gradient-to-br from-[#14532D] via-[#166534] to-[#0B3A1E] select-none">
      {/* Subtle warm wooden table texture dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(#FEF08A 1.1px, transparent 1.1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Slim Top Header Bar */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white bg-[#FFFDF5] px-3 py-1.5 font-display text-xs font-extrabold text-[#14532D] shadow-[0_3px_0_#0B3A1E] hover:bg-[#FEF9C3] sm:px-4 sm:py-2 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#15803D]" />
          <span>{closeLabel}</span>
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-[#FEF08A] sm:text-sm">
            <BookOpen className="h-4 w-4" />
            <span>BUKU POP-UP HAIWAN ZOO</span>
          </div>
          <span className="font-display text-[10px] font-bold text-[#DCFCE7] sm:text-xs">
            Helaian {animal.number} daripada {ZOO_BOOK_ANIMALS.length} · Selak untuk haiwan seterusnya!
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
          }}
          aria-label="Tutup buku"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#FFFDF5]/95 text-[#14532D] shadow-[0_3px_0_#0B3A1E] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Main Open 3D Pop-Up Book Stage */}
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-2 py-1 sm:px-5 sm:py-2">
        {/* Left Page-Turn Arrow */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={isFirst}
          aria-label="Helaian sebelum"
          className={`z-30 mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-3 border-white shadow-xl transition-transform sm:mr-3 sm:h-13 sm:w-13 ${
            isFirst
              ? 'cursor-not-allowed bg-white/30 text-white/50'
              : 'cursor-pointer bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] text-[#451A03] hover:scale-108 active:scale-95'
          }`}
        >
          <ChevronLeft className="h-7 w-7 sm:h-8 sm:w-8" />
        </button>

        {/* Hardcover Book Jacket */}
        <div
          style={{ perspective: '1800px' }}
          className="relative flex h-full max-h-[540px] w-full max-w-[1000px] items-stretch"
        >
          {/* Red silk bookmark ribbon hanging gently from top center spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-1/2 z-30 h-9 w-4 -translate-x-1/2 rounded-b-sm bg-gradient-to-b from-[#DC2626] to-[#991B1B] shadow-md sm:h-12 sm:w-5"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)' }}
          />

          {/* Outer leather hardcover border & stacked paper edges */}
          <div className="relative flex w-full overflow-hidden rounded-[1.5rem] border-[6px] border-[#92400E] bg-[#FDE68A] p-1.5 shadow-[0_14px_0_#451A03,0_26px_54px_rgba(0,0,0,0.48)] sm:rounded-[2rem] sm:border-[10px] sm:p-2.5">
            {/* Layered stacked paper edges on left & right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 left-0 w-2 border-r border-[#D6D3D1] bg-gradient-to-r from-[#E7E5E4] to-[#FFFDF5] sm:w-3"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 right-0 w-2 border-l border-[#D6D3D1] bg-gradient-to-l from-[#E7E5E4] to-[#FFFDF5] sm:w-3"
            />

            {/* Animated 2-Page Pop-Up Spread */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={animal.id}
                custom={direction}
                initial={{
                  opacity: 0,
                  rotateY: direction > 0 ? 32 : -32,
                  scale: 0.94,
                }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  rotateY: direction > 0 ? -28 : 28,
                  scale: 0.95,
                }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative grid w-full grid-cols-1 overflow-hidden rounded-xl bg-[#FFFDF5] shadow-inner md:grid-cols-2 sm:rounded-2xl"
              >
                {/* Center Book Spine Fold Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/14 to-transparent md:block"
                />

                {/* =====================================================
                    LEFT PAGE: 3D POP-UP ANIMAL DIORAMA CUT-OUT!
                   ===================================================== */}
                <div
                  style={{ backgroundColor: animal.bgTint }}
                  className="relative flex flex-col items-center justify-center overflow-hidden p-4 sm:p-6 md:border-r md:border-[#E7E5E4]"
                >
                  {/* Decorative paper-cut corner clouds */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-4 h-7 w-16 rounded-full bg-white/85 shadow-sm sm:h-8 sm:w-20"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-6 h-5 w-14 rounded-full bg-white/75 shadow-sm sm:h-6 sm:w-16"
                  />

                  {/* Subtle paper-fold base shadow directly beneath the pop-up cutout */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-6 h-6 w-[74%] rounded-[50%] bg-black/16 blur-sm sm:bottom-9"
                  />

                  {/* Pop-Up Scalloped Paper Grass Tab Behind Animal */}
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: animal.paperTint }}
                    className="pointer-events-none absolute inset-x-4 bottom-0 h-20 rounded-t-[50%] border-t-4 border-white/90 sm:h-24"
                  />

                  {/* The Rising 3D Paper Pop-Up Animal Cut-Out Card! */}
                  <motion.button
                    key={`popup-${animal.id}-${popBounce}`}
                    type="button"
                    onClick={handlePopTap}
                    initial={{ scale: 0.72, y: 46, rotateX: 52 }}
                    animate={{ scale: 1, y: 0, rotateX: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 230,
                      damping: 16,
                      delay: 0.08,
                    }}
                    whileHover={{ scale: 1.04, y: -6, rotate: -1 }}
                    whileTap={{ scale: 0.96, y: 2 }}
                    style={{
                      transformOrigin: '50% 100%',
                      borderColor: '#FFFFFF',
                      boxShadow: `0 12px 0 ${animal.shadow}, 0 22px 32px rgba(0,0,0,0.24)`,
                    }}
                    aria-label={`Tekan gambar ${animal.name} untuk dengar bunyinya`}
                    className="group relative z-10 w-full max-w-[380px] cursor-pointer overflow-hidden rounded-[1.75rem] border-[6px] bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#14532D]">
                      <img
                        src={animal.image}
                        alt={`${animal.name} di ${animal.habitat}`}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: animal.thumbPosition }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {/* Cute die-cut paper shine */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/25 to-transparent"
                      />
                      {/* Page number sticker on pop-up */}
                      <span
                        style={{ backgroundColor: animal.accent }}
                        className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border-3 border-white font-display text-base font-black text-white shadow-lg"
                      >
                        {animal.number}
                      </span>
                      {/* Small sound prompt chip */}
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border-2 border-white bg-[#15803D]/92 px-3 py-1 font-display text-[11px] font-extrabold text-white shadow-md">
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Tekan!</span>
                      </span>
                    </div>
                  </motion.button>
                </div>

                {/* =====================================================
                    RIGHT PAGE: STORYBOOK NAME, HABITAT, FACT & SOUND
                   ===================================================== */}
                <div className="relative flex flex-col justify-between bg-[#FFFDF5] p-4 sm:p-7">
                  {/* Top decorative notebook margin strip */}
                  <div className="flex items-center justify-between border-b-2 border-dashed border-[#E2E8F0] pb-2">
                    <span
                      style={{ color: animal.accent }}
                      className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider sm:text-sm"
                    >
                      <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                      <span>Helaian {animal.number} / {ZOO_BOOK_ANIMALS.length}</span>
                    </span>
                    <span
                      style={{ backgroundColor: animal.paperTint, color: animal.accent }}
                      className="rounded-full px-2.5 py-0.5 font-display text-[11px] font-extrabold"
                    >
                      Pop-Up Zoo
                    </span>
                  </div>

                  {/* Main Animal Name & Friendly Fact */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                    className="my-auto flex flex-col items-center py-3 text-center md:items-start md:text-left"
                  >
                    <h2
                      style={{
                        color: animal.accent,
                        textShadow: '0 2px 0 rgba(0,0,0,0.06)',
                      }}
                      className="font-display text-4xl font-black leading-tight sm:text-5xl lg:text-6xl"
                    >
                      {animal.name}
                    </h2>

                    <div
                      style={{ borderColor: animal.accent, backgroundColor: animal.bgTint }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-xs font-extrabold text-[#1F2A1E] sm:text-sm"
                    >
                      <MapPin className="h-4 w-4 shrink-0" style={{ color: animal.accent }} />
                      <span>{animal.habitat}</span>
                    </div>

                    <p className="mt-4 max-w-md rounded-2xl border-2 border-[#FEF08A] bg-[#FFFBEB] px-4 py-3 font-display text-sm font-bold leading-relaxed text-[#334155] shadow-sm sm:text-base lg:text-lg">
                      {animal.fact}
                    </p>
                  </motion.div>

                  {/* Bottom Big Sound Button + Page Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[#E2E8F0] pt-3">
                    <button
                      type="button"
                      onClick={handlePopTap}
                      style={{
                        backgroundColor: animal.accent,
                        boxShadow: `0 4px 0 ${animal.shadow}`,
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white px-5 py-2.5 font-display text-sm font-extrabold text-white transition-transform hover:brightness-105 active:translate-y-0.5 sm:px-6 sm:py-3 sm:text-base"
                    >
                      <Volume2 className="h-5 w-5" />
                      <span>Dengar Bunyi {animal.name}</span>
                    </button>

                    <span className="font-display text-xs font-bold text-[#94A3B8]">
                      ms. {animal.number}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Page-Turn Arrow */}
        <button
          type="button"
          onClick={handleNext}
          disabled={isLast}
          aria-label="Helaian seterusnya"
          className={`z-30 ml-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-3 border-white shadow-xl transition-transform sm:ml-3 sm:h-13 sm:w-13 ${
            isLast
              ? 'cursor-not-allowed bg-white/30 text-white/50'
              : 'cursor-pointer bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] text-[#451A03] hover:scale-108 active:scale-95'
          }`}
        >
          <ChevronRight className="h-7 w-7 sm:h-8 sm:w-8" />
        </button>
      </div>

      {/* Bottom Colorful Paper Bookmark Tabs (Jump directly to any of the 10 animals!) */}
      <div className="relative z-20 flex shrink-0 flex-col items-center gap-1.5 px-3 pb-3 pt-1">
        <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border-2 border-[#FEF08A]/75 bg-[#0B3A1E]/70 px-3 py-1.5 backdrop-blur-sm sm:gap-2">
          {ZOO_BOOK_ANIMALS.map((a, idx) => {
            const active = idx === pageIndex;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => goToPage(idx)}
                title={a.name}
                aria-label={`Pergi ke helaian ${a.number}: ${a.name}`}
                style={{
                  backgroundColor: active ? a.accent : '#FFFDF5',
                  color: active ? '#FFFFFF' : '#14532D',
                  borderColor: active ? '#FEF08A' : a.accent,
                }}
                className={`flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 px-2.5 font-display text-xs font-extrabold transition-transform ${
                  active ? 'scale-110 shadow-lg' : 'opacity-88 hover:scale-105 hover:opacity-100'
                }`}
              >
                <span className="sm:hidden">{a.number}</span>
                <span className="hidden sm:inline">{a.number}. {a.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
