import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  ArrowRight,
  ArrowLeft,
  Star,
  Sparkles,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ConfettiAndStarsBurst, ZooAmbientLayer } from './ZooAmbientLayer';
import { ZookeeperTransitionModal } from './ZookeeperTransitionModal';
import { ZooBookIconButton } from './ZooAnimalBookOverlay';

type FeedAnimalId = 'kuda' | 'rusa' | 'gajah' | 'arnab' | 'harimau';

interface AnimalInfo {
  id: FeedAnimalId;
  name: string;
  image: string;
  happyImage: string;
  thumbPosition: string;
  foodName: string;
  accent: string;
  shadow: string;
  hasWater?: boolean;
  actionDesc: string;
  happyDesc: string;
  hungerPhrase: string;
  fedPhrase: string;
  wrongPhrase: string;
}

const ANIMAL_INFO: Record<FeedAnimalId, AnimalInfo> = {
  kuda: {
    id: 'kuda',
    name: 'Kuda',
    image: '/src/assets/images/l1_sad_kuda_1797690435929.jpg',
    happyImage: '/src/assets/images/l1_happy_kuda_1797690456375.jpg',
    thumbPosition: '55% 42%',
    foodName: 'epal merah',
    accent: '#9A3412',
    shadow: '#5C1D07',
    actionDesc: 'Seekor kuda coklat 3D yang sedih dan lapar di tepi palung kosong',
    happyDesc: 'Seekor kuda coklat 3D yang ceria tersenyum makan epal merah',
    hungerPhrase:
      'Kesiannya haiwan ini, dia nampak letih dan lapar! Jom teka nama haiwan ini supaya dia dapat makan epal merah!',
    fedPhrase:
      'Krup, krap! Manisnya epal ini! Wah, Kuda gembira sangat dapat makan epal!',
    wrongPhrase:
      'Opps, bukan yang itu! Cuba teka nama haiwan ini sekali lagi ya.',
  },
  rusa: {
    id: 'rusa',
    name: 'Rusa',
    image: '/src/assets/images/l1_sad_rusa_1797690436197.jpg',
    happyImage: '/src/assets/images/l1_happy_rusa_1797690460042.jpg',
    thumbPosition: '50% 45%',
    foodName: 'daun hijau',
    accent: '#B45309',
    shadow: '#78350F',
    actionDesc: 'Seekor rusa berbintik 3D yang sedih dan lapar di taman bunga zoo',
    happyDesc: 'Seekor rusa berbintik 3D yang ceria tersenyum makan daun hijau',
    hungerPhrase:
      'Alamak, tengok muka haiwan ini… perutnya berbunyi lapar! Jom teka nama haiwan ini untuk beri dia makan daun hijau!',
    fedPhrase:
      'Nyum, nyum! Segarnya daun hijau ini! Terima kasih kawan-kawan, Rusa sudah kenyang dan gembira!',
    wrongPhrase:
      'Eh, bukan yang itu. Cuba lihat tanduknya dan teka nama haiwan ini ya!',
  },
  arnab: {
    id: 'arnab',
    name: 'Arnab',
    image: '/src/assets/images/l1_sad_arnab_1797690437823.jpg',
    happyImage: '/src/assets/images/l1_happy_arnab_1797690460804.jpg',
    thumbPosition: '50% 46%',
    foodName: 'lobak merah',
    accent: '#15803D',
    shadow: '#0B3A1E',
    actionDesc: 'Seekor arnab gebu 3D yang sedih dan lapar memegang perut di tepi pinggan kosong',
    happyDesc: 'Seekor arnab gebu 3D yang ceria tersenyum makan lobak merah',
    hungerPhrase:
      'Tengok telinga panjang dia… haiwan comel ini sedang lapar! Jom teka nama haiwan ini untuk beri dia lobak merah!',
    fedPhrase: 'Wah, sedapnya lobak merah! Tengok Arnab melompat gembira!',
    wrongPhrase:
      'Alamak, tersilap tekan! Cuba tengok gambarnya dan teka nama haiwan ini ya.',
  },
  gajah: {
    id: 'gajah',
    name: 'Gajah',
    image: '/src/assets/images/l1_sad_gajah_1797690438931.jpg',
    happyImage: '/src/assets/images/l1_happy_gajah_1797690456496.jpg',
    thumbPosition: '50% 44%',
    foodName: 'pisang',
    accent: '#0284C7',
    shadow: '#075985',
    actionDesc: 'Seekor anak gajah 3D yang sedih dan lapar di tepi dulang kayu kosong',
    happyDesc: 'Seekor anak gajah 3D yang ceria mengangkat belalai bersama pisang kuning',
    hungerPhrase:
      'Belalai haiwan ini sudah mula mencari makanan, dia lapar sangat! Jom teka nama haiwan ini untuk beri dia pisang!',
    fedPhrase:
      'Fuh, sedapnya pisang ini! Gajah angkat belalai tanda gembira dan terima kasih!',
    wrongPhrase:
      'Bukan yang itu sayang. Cuba cari dan teka nama haiwan ini yang bermula dengan huruf G!',
  },
  harimau: {
    id: 'harimau',
    name: 'Harimau',
    image: '/src/assets/images/l1_sad_harimau_1797690438440.jpg',
    happyImage: '/src/assets/images/l1_happy_harimau_1797690460482.jpg',
    thumbPosition: '50% 44%',
    foodName: 'daging',
    accent: '#C2410C',
    shadow: '#7C2D12',
    hasWater: false,
    actionDesc: 'Seekor anak harimau 3D yang sedih dan lapar memegang perut di tepi mangkuk kosong',
    happyDesc: 'Seekor anak harimau 3D yang ceria mengangkat tangan bersama semangkuk daging',
    hungerPhrase:
      'Grruuu… bunyi perut haiwan ini sedang lapar! Bantu Penjaga Zoo teka nama haiwan ini untuk beri dia daging!',
    fedPhrase:
      'Nyam, nyam! Sedapnya daging! Harimau sudah kenyang dan tersenyum gembira!',
    wrongPhrase:
      'Eh, belum tepat lagi! Cuba lihat belang pada badannya dan teka nama haiwan ini!',
  },
};

interface FeedQuestion {
  number: number;
  answerId: FeedAnimalId;
  choices: FeedAnimalId[];
}

// 5 exact animals in requested order: Kuda, Rusa, Arnab, Gajah, Harimau
const QUESTIONS: FeedQuestion[] = [
  { number: 1, answerId: 'kuda', choices: ['kuda', 'rusa', 'arnab'] },
  { number: 2, answerId: 'rusa', choices: ['arnab', 'rusa', 'gajah'] },
  { number: 3, answerId: 'arnab', choices: ['harimau', 'arnab', 'kuda'] },
  { number: 4, answerId: 'gajah', choices: ['gajah', 'kuda', 'rusa'] },
  { number: 5, answerId: 'harimau', choices: ['kuda', 'arnab', 'harimau'] },
];

/** Crisp stylized 3D food illustrations drawn cleanly as vector art */
function FoodIllustration({ animalId, className = 'h-12 w-12' }: { animalId: FeedAnimalId; className?: string }) {
  switch (animalId) {
    case 'kuda':
      // Glossy Red Apple
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Epal merah">
          <path d="M32 16 C32 8 38 6 42 7" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M34 14 C40 6 50 8 48 16 C42 18 37 18 34 14 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <path d="M32 18 C22 14 10 22 12 38 C14 52 24 58 32 54 C40 58 50 52 52 38 C54 22 42 14 32 18 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <ellipse cx="22" cy="30" rx="4.5" ry="8" fill="#FCA5A5" opacity="0.7" transform="rotate(-18 22 30)" />
        </svg>
      );
    case 'rusa':
      // Fresh Green Leaves
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Daun hijau">
          <path d="M12 52 C14 26 32 10 54 12 C52 34 36 52 12 52 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <path d="M14 50 L48 16" stroke="#DCFCE7" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 38 L24 24 M34 28 L34 18 M28 36 L42 36" stroke="#DCFCE7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'gajah':
      // Sweet Yellow Banana
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Pisang kuning">
          <path d="M14 44 C26 52 46 46 52 20 C54 14 48 10 44 14 C40 30 28 38 14 36 C10 36 10 42 14 44 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
          <path d="M47 13 L50 8" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 39 L9 41" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 41 C30 43 42 38 46 22" stroke="#FEF9C3" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'arnab':
      // Crunchy Orange Carrot
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Lobak merah">
          <path d="M42 18 C46 8 56 8 52 18 M38 18 C36 8 44 6 45 14 M46 22 C56 18 58 28 48 26" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M46 20 C48 22 46 26 44 28 L16 54 C12 56 10 54 12 50 L38 22 C40 20 44 18 46 20 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M36 28 L42 33 M28 36 L34 41 M21 44 L26 48" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'harimau':
      // Hearty Cartoon Meat/Steak
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Daging segar">
          <path d="M12 34 C10 20 26 12 42 16 C54 19 58 32 52 44 C46 54 28 54 18 48 C14 45 12 40 12 34 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M17 34 C16 24 28 18 40 21 C48 23 51 32 47 40 C42 47 28 47 21 43 C18 41 17 38 17 34 Z" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
          <circle cx="30" cy="33" r="7" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
        </svg>
      );
  }
}

const LEVEL1_TO_2_SPEECH =
  'Tahniah! Awak sudah berjaya mengenal nama haiwan dan memberi makanan kepada mereka. Sekarang, mari kita meneka huruf yang hilang dalam nama haiwan pula!';

interface Level1LettersGameProps {
  onBackToMap: () => void;
  onCompleteLevel1: () => void;
  onAdvanceToLevel2?: () => void;
  onOpenBook?: () => void;
}

export function Level1LettersGame({
  onBackToMap,
  onCompleteLevel1,
  onAdvanceToLevel2,
  onOpenBook,
}: Level1LettersGameProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [fedMap, setFedMap] = useState<Record<number, boolean>>({});
  const [wrongId, setWrongId] = useState<FeedAnimalId | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [feedingAnim, setFeedingAnim] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQ = QUESTIONS[questionIndex];
  const currentAnimal = ANIMAL_INFO[currentQ.answerId];
  const isFed = Boolean(fedMap[currentQ.number]);
  const totalFed = Object.values(fedMap).filter(Boolean).length;
  const allFed = totalFed === QUESTIONS.length;

  // Preload all 10 animal scenes (5 sad hungry + 5 happy cheerful) immediately
  useEffect(() => {
    Object.values(ANIMAL_INFO).forEach((a) => {
      const sadImg = new Image();
      sadImg.src = a.image;
      const happyImg = new Image();
      happyImg.src = a.happyImage;
    });
  }, []);

  const speakCurrentQuestion = (q: FeedQuestion) => {
    const info = ANIMAL_INFO[q.answerId];
    soundEngine.speakWord(info.hungerPhrase);
  };

  useEffect(() => {
    if (finished) {
      soundEngine.prefetch([
        'Alamak, gambar haiwan zoo ni dah terpisah kepada empat kepingan! Jom seret dan cantumkan kesemua empat kepingan kat sebelah kanan tu untuk tengok haiwan apa ni!',
        'Haiwan ini ada tanduk yang cantik! Cantumkan 4 kepingan puzzle Rusa (2 atas, 2 bawah)!',
      ]);
      return;
    }
    setWrongId(null);
    setFeedback(null);
    setShowConfetti(false);
    setFeedingAnim(false);
    if (!fedMap[currentQ.number]) {
      const t = window.setTimeout(() => {
        speakCurrentQuestion(currentQ);
      }, 200);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex, finished]);

  const handleSelectSign = (choiceId: FeedAnimalId) => {
    if (isFed || feedingAnim) return;
    soundEngine.startAmbientMusic();

    if (choiceId === currentQ.answerId) {
      setWrongId(null);
      setFeedingAnim(true);
      soundEngine.playTap();
      // Food flies toward animal -> munch -> celebration + Malay praise + real animal sound
      window.setTimeout(() => {
        soundEngine.playMunch();
      }, 420);
      window.setTimeout(() => {
        setFeedingAnim(false);
        setFedMap((prev) => ({ ...prev, [currentQ.number]: true }));
        setFeedback(currentAnimal.fedPhrase);
        setShowConfetti(true);
        soundEngine.playCorrect();
        soundEngine.speakThenPlayAnimal(currentAnimal.fedPhrase, choiceId);
      }, 880);
    } else {
      setWrongId(choiceId);
      setFeedback(currentAnimal.wrongPhrase);
      soundEngine.playWrong();
      soundEngine.speakWord(currentAnimal.wrongPhrase);
      window.setTimeout(() => setWrongId(null), 550);
    }
  };

  const handlePrev = () => {
    if (questionIndex <= 0) return;
    soundEngine.playTap();
    setQuestionIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    soundEngine.playTap();
    if (allFed) {
      setFinished(true);
      return;
    }
    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex((i) => i + 1);
    } else if (!isFed) {
      setFeedback('Sila beri makan haiwan soalan 5 dahulu ya!');
      soundEngine.speakWord('Sila beri makan haiwan soalan lima dahulu ya!');
    } else {
      const firstUnfed = QUESTIONS.findIndex((q) => !fedMap[q.number]);
      if (firstUnfed !== -1) {
        setQuestionIndex(firstUnfed);
      } else {
        setFinished(true);
      }
    }
  };

  // ==============================================================
  // ZOOKEEPER TRANSITION: LEVEL 1 -> LEVEL 2
  // ==============================================================
  if (finished) {
    return (
      <ZookeeperTransitionModal
        badgeText="LEVEL 1 SELESAI · 5 / 5 BINTANG"
        titleText="TAHNIAH! HEBAT SEKALI!"
        speechText={LEVEL1_TO_2_SPEECH}
        primaryButtonLabel="KE LEVEL 2!"
        backgroundImage="/src/assets/images/zoo_3d_zookeeper_happy_l1_1797667322133.jpg"
        onPrimaryAction={() => {
          if (onAdvanceToLevel2) {
            onAdvanceToLevel2();
          } else {
            onCompleteLevel1();
          }
        }}
        onOpenMap={onCompleteLevel1}
      />
    );
  }

  // ==============================================================
  // FULL-SCREEN "BERI MAKAN HAIWAN" STAGE (1/5 -> 5/5)
  // ==============================================================
  return (
    <div className="fixed inset-0 z-20 h-dvh w-screen overflow-hidden bg-[#14532D] select-none">
      {/* Pre-mounted matched SAD (hungry) & HAPPY (fed) 3D animal scenes for instant 0ms expression swap */}
      {QUESTIONS.map((q) => {
        const info = ANIMAL_INFO[q.answerId];
        const isCurrent = q.answerId === currentQ.answerId;
        const showHappy = isCurrent && Boolean(fedMap[q.number]);
        return (
          <div key={info.id}>
            <img
              src={info.image}
              alt={isCurrent && !showHappy ? info.actionDesc : ''}
              aria-hidden={!isCurrent || showHappy}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover object-[50%_42%] transition-opacity duration-500 ${
                isCurrent && !showHappy ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
            <img
              src={info.happyImage}
              alt={showHappy ? info.happyDesc : ''}
              aria-hidden={!showHappy}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover object-[50%_42%] transition-opacity duration-500 ${
                showHappy ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          </div>
        );
      })}

      {/* Living zoo ambient butterflies, clouds, sunbeams & foliage */}
      <ZooAmbientLayer hasWater={Boolean(currentAnimal.hasWater)} />

      {/* Subtle top & bottom scrims preserving full clarity on every animal's face */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-black/38 via-black/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-black/62 via-black/26 to-transparent"
      />

      {showConfetti && <ConfettiAndStarsBurst count={40} />}

      {/* Floating Hunger / Happy Thought Bubble tucked safely in upper-right corner */}
      <motion.div
        key={`thought-${currentQ.number}-${isFed ? 'fed' : 'hungry'}`}
        initial={{ opacity: 0, scale: 0.75, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
        transition={{
          opacity: { duration: 0.3 },
          scale: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-none fixed right-3 top-20 z-20 sm:right-6 sm:top-20"
      >
        <div
          className={`relative flex flex-col items-center gap-0.5 rounded-[2rem] border-3 px-3.5 py-2 shadow-2xl sm:px-4 sm:py-2.5 ${
            isFed
              ? 'border-[#86EFAC] bg-[#DCFCE7]/95'
              : 'border-[#FDE047] bg-[#FFFDF5]/95'
          }`}
        >
          {isFed ? (
            <>
              <div className="flex items-center gap-1 text-[#DC2626]">
                <Heart className="h-7 w-7 fill-[#EF4444] sm:h-9 sm:w-9" />
              </div>
              <span className="font-display text-xs font-extrabold text-[#14532D] sm:text-sm">
                Kenyang!
              </span>
            </>
          ) : (
            <>
              <FoodIllustration animalId={currentQ.answerId} className="h-11 w-11 sm:h-14 sm:w-14" />
              <span className="font-display text-[11px] font-extrabold text-[#B45309] sm:text-xs">
                Lapar!
              </span>
            </>
          )}
          {/* Cute thought bubble tail dots */}
          <span
            aria-hidden="true"
            className="absolute -bottom-2.5 left-4 h-3 w-3 rounded-full border-2 border-[#FDE047] bg-white"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-4.5 left-1.5 h-2 w-2 rounded-full border-2 border-[#FDE047] bg-white"
          />
        </div>
      </motion.div>

      {/* Interactive Starting-Letter Hint Box tucked safely in upper-left corner (K / R / A / G / H) */}
      <motion.button
        key={`hint-letter-${currentQ.number}-${isFed ? 'fed' : 'hungry'}`}
        type="button"
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => {
          soundEngine.playTap();
          const firstLetter = currentAnimal.name.charAt(0).toUpperCase();
          soundEngine.speakWord(
            isFed
              ? `${firstLetter} untuk ${currentAnimal.name}!`
              : `Petunjuk! Nama haiwan ini bermula dengan huruf ${firstLetter}.`
          );
        }}
        aria-label={`Petunjuk huruf permulaan ${currentAnimal.name.charAt(0).toUpperCase()}`}
        className={`fixed left-3 top-16 z-20 flex cursor-pointer flex-col items-center rounded-3xl border-3 px-2.5 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors sm:left-6 sm:top-20 sm:rounded-[2rem] sm:border-4 sm:px-6 sm:py-3.5 ${
          isFed
            ? 'border-[#86EFAC] bg-[#DCFCE7]/95 text-[#14532D]'
            : 'border-[#FDE047] bg-[#FFFDF5]/95 text-[#92400E]'
        }`}
      >
        <span className="flex items-center gap-1 font-display text-[10px] font-extrabold uppercase tracking-wider sm:gap-1.5 sm:text-sm">
          <span>Petunjuk</span>
          <Volume2 className="h-3.5 w-3.5 opacity-85 sm:h-4.5 sm:w-4.5" />
        </span>
        <span
          className={`mt-1 flex h-13 w-13 items-center justify-center rounded-2xl border-3 font-display text-3xl font-black shadow-inner sm:mt-1.5 sm:h-24 sm:w-24 sm:rounded-[1.5rem] sm:border-4 sm:text-6xl lg:h-28 lg:w-28 lg:text-7xl ${
            isFed
              ? 'border-[#22C55E] bg-[#15803D] text-white'
              : 'border-[#F59E0B] bg-gradient-to-b from-[#FEF08A] to-[#FACC15] text-[#78350F]'
          }`}
        >
          {currentAnimal.name.charAt(0).toUpperCase()}
        </span>
        <span className="mt-1 font-display text-[10px] font-extrabold leading-none sm:mt-1.5 sm:text-sm">
          {isFed ? (
            <span className="inline-flex items-center gap-1 text-[#15803D]">
              {currentAnimal.name}
              <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          ) : (
            `Huruf ${currentAnimal.name.charAt(0).toUpperCase()}`
          )}
        </span>
      </motion.button>

      {/* Flying Food Animation straight from signpost toward the hungry animal! */}
      <AnimatePresence>
        {feedingAnim && (
          <motion.div
            key={`fly-food-${currentQ.number}`}
            initial={{ x: '-50%', y: '34vh', scale: 0.9, rotate: -15, opacity: 1 }}
            animate={{ x: '-50%', y: '-6vh', scale: 1.55, rotate: 24, opacity: 0.95 }}
            exit={{ scale: 0.2, opacity: 0 }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed left-1/2 top-1/2 z-40"
          >
            <div className="rounded-full bg-[#FEF08A]/55 p-3 shadow-[0_0_32px_#FDE047]">
              <FoodIllustration animalId={currentQ.answerId} className="h-20 w-20 sm:h-24 sm:w-24" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation + Slim Non-Overlapping Instruction Strip (clears every animal's face & global Muzik button!) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-3 pt-2.5 sm:px-4 sm:pt-3 sm:pr-44">
        <div className="flex shrink-0 items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onBackToMap();
            }}
            className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFDF5]/92 px-3 py-1.5 font-display text-xs font-bold text-[#1F2A1E] shadow-lg backdrop-blur-sm hover:bg-white sm:px-3.5 sm:py-2 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#15803D]" />
            <span>Peta Zoo</span>
          </button>
          {onOpenBook && <ZooBookIconButton onClick={onOpenBook} />}
        </div>

        {/* Sleek slim single/double-line instruction pill tucked safely inside the top sky strip on md+ */}
        <div className="hidden min-w-0 flex-1 justify-center px-1 md:flex">
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.div
                key={`fb-top-${currentQ.number}-${feedback}`}
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className={`pointer-events-auto flex max-w-[680px] items-center gap-2 rounded-full border-2 border-white px-3.5 py-1 text-center font-display text-[12px] font-bold leading-tight text-white shadow-lg lg:text-[13px] ${
                  isFed ? 'bg-[#15803D]/95' : 'bg-[#DC2626]/95'
                }`}
              >
                {isFed && <Star className="h-4 w-4 shrink-0 fill-[#FDE047] text-[#FDE047]" />}
                <span className="flex-1">
                  {personalizeZookeeperText(feedback, soundEngine.getPlayerName())}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    isFed
                      ? soundEngine.speakThenPlayAnimal(currentAnimal.fedPhrase, currentAnimal.id)
                      : soundEngine.speakWord(feedback)
                  }
                  aria-label="Ulang suara ayat ini"
                  className="btn-3d-amber flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`prompt-top-${currentQ.number}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-auto flex max-w-[680px] items-center gap-2 rounded-full border-2 border-[#FDE047] bg-[#14532D]/88 px-3.5 py-1 text-center font-display text-[12px] font-bold leading-tight text-[#FFFBEB] shadow-lg backdrop-blur-sm lg:text-[13px]"
              >
                <span className="shrink-0 rounded-full bg-[#FDE047] px-2 py-0.5 text-[10px] font-extrabold text-[#451A03]">
                  {currentQ.number}/5
                </span>
                <span className="flex-1">{currentAnimal.hungerPhrase}</span>
                <button
                  type="button"
                  onClick={() => speakCurrentQuestion(currentQ)}
                  aria-label="Bacakan arahan dalam Bahasa Melayu standard"
                  className="btn-3d-amber flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFBEB]/92 px-3 py-1.5 font-display text-xs font-bold text-[#92400E] shadow-lg backdrop-blur-sm tabular-nums max-sm:mr-14 sm:text-sm">
          <span className="hidden items-center gap-0.5 lg:flex">
            {QUESTIONS.map((q) => (
              <Star
                key={q.number}
                className={`h-4 w-4 ${
                  fedMap[q.number]
                    ? 'fill-[#F59E0B] text-[#D97706]'
                    : 'text-[#CBD5E1]'
                }`}
              />
            ))}
          </span>
          <span>
            {totalFed}/{QUESTIONS.length}
          </span>
        </div>
      </div>

      {/* Bottom Interactive Dock: Compact Mobile Prompt + 3 Wooden Signpost Word Buttons + Navigation */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[1160px] px-3 pb-3 sm:px-6 sm:pb-4">
        {/* Compact mobile-only instruction/feedback pill (kept out of animal face area!) */}
        <div className="mb-2 flex justify-center md:hidden">
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.div
                key={`fb-mob-${currentQ.number}-${feedback}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex max-w-full items-center gap-2 rounded-2xl border-2 border-white px-3 py-1 text-center font-display text-[11px] font-bold leading-snug text-white shadow-lg ${
                  isFed ? 'bg-[#15803D]/95' : 'bg-[#DC2626]/95'
                }`}
              >
                <span className="flex-1">
                  {personalizeZookeeperText(feedback, soundEngine.getPlayerName())}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    isFed
                      ? soundEngine.speakThenPlayAnimal(currentAnimal.fedPhrase, currentAnimal.id)
                      : soundEngine.speakWord(feedback)
                  }
                  aria-label="Ulang suara ayat ini"
                  className="btn-3d-amber flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <Volume2 className="h-3 w-3" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`prompt-mob-${currentQ.number}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex max-w-full items-center gap-2 rounded-2xl border-2 border-[#FDE047] bg-[#14532D]/90 px-3 py-1 text-center font-display text-[11px] font-bold leading-snug text-[#FFFBEB] shadow-lg backdrop-blur-sm"
              >
                <span className="shrink-0 rounded-full bg-[#FDE047] px-1.5 py-0.5 text-[10px] font-extrabold text-[#451A03]">
                  {currentQ.number}/5
                </span>
                <span className="flex-1">{currentAnimal.hungerPhrase}</span>
                <button
                  type="button"
                  onClick={() => speakCurrentQuestion(currentQ)}
                  aria-label="Bacakan arahan dalam Bahasa Melayu standard"
                  className="btn-3d-amber flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <Volume2 className="h-3 w-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3 Wooden Zoo Signpost Word Cards (with dedicated speaker button per sign!) */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-4">
          {currentQ.choices.map((choiceId) => {
            const info = ANIMAL_INFO[choiceId];
            const isCorrectChoice = isFed && choiceId === currentQ.answerId;
            const isWrongChoice = wrongId === choiceId;

            return (
              <motion.div
                key={`${currentQ.number}-${choiceId}`}
                whileHover={!isFed && !feedingAnim ? { scale: 1.05, y: -4 } : undefined}
                animate={isWrongChoice ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className={`relative flex items-center justify-between gap-1 rounded-2xl border-3 p-1 transition-colors sm:gap-1.5 sm:border-4 sm:p-2 ${
                  isCorrectChoice
                    ? 'border-[#86EFAC] bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-[0_7px_0_#0B3A1E,0_12px_24px_rgba(0,0,0,0.4)]'
                    : isWrongChoice
                      ? 'border-[#FCA5A5] bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white shadow-[0_7px_0_#7F1D1D,0_12px_24px_rgba(0,0,0,0.4)]'
                      : isFed
                        ? 'border-[#D6D3D1]/60 bg-[#78716C]/55 text-white/65 opacity-60'
                        : 'border-[#FEF08A] bg-gradient-to-b from-[#D97706] via-[#B45309] to-[#78350F] text-white shadow-[0_7px_0_#451A03,0_14px_24px_rgba(0,0,0,0.42)] hover:brightness-110'
                }`}
              >
                {/* Decorative brass corner nails on wooden signpost */}
                <span aria-hidden="true" className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#FEF08A]/85" />
                <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#FEF08A]/85" />

                {/* Main clickable signpost word button */}
                <button
                  type="button"
                  disabled={isFed || feedingAnim}
                  onClick={() => handleSelectSign(choiceId)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 py-2 font-display text-xs font-extrabold tracking-wide drop-shadow-[0_2px_0_rgba(0,0,0,0.45)] disabled:cursor-default sm:gap-1.5 sm:py-3 sm:text-2xl lg:text-3xl"
                >
                  <span className="truncate">{info.name}</span>
                  {isCorrectChoice && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FEF08A] sm:h-7 sm:w-7" />
                  )}
                </button>

                {/* Dedicated voice readout button for this signpost (Bahasa Melayu standard!) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.speakWord(info.name);
                  }}
                  title={`Dengar perkataan ${info.name}`}
                  aria-label={`Sebut perkataan ${info.name} dalam Bahasa Melayu standard`}
                  className="flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#FFFBEB] text-[#92400E] shadow hover:bg-[#FEF08A] sm:h-10 sm:w-10"
                >
                  <Volume2 className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Dedicated Always-Visible Sebelum / Seterusnya Row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
          {questionIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-white/90 px-4 py-1.5 font-display text-xs font-bold text-[#1F2A1E] shadow-lg hover:bg-white sm:px-5 sm:py-2 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 text-[#15803D]" />
              <span>Sebelum</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-6 py-1.5 font-display text-sm font-bold transition-transform hover:scale-105 sm:px-8 sm:py-2 sm:text-base ${
              isFed || allFed
                ? 'btn-3d-yellow animate-glow-yellow'
                : 'border-2 border-white/85 bg-[#15803D]/90 text-white shadow-[0_4px_0_#0B3A1E] hover:bg-[#15803D]'
            }`}
          >
            <Sparkles className={`h-4 w-4 ${isFed || allFed ? 'text-[#B45309]' : 'text-[#FEF08A]'}`} />
            <span>
              {allFed
                ? 'SELESAI LEVEL 1!'
                : questionIndex < QUESTIONS.length - 1
                  ? isFed
                    ? `HAIWAN SETERUSNYA (${questionIndex + 2}/${QUESTIONS.length})`
                    : `LANGKAU KE SOALAN ${questionIndex + 2}/${QUESTIONS.length}`
                  : !isFed
                    ? 'BERI MAKAN SOALAN 5/5'
                    : 'SEMAK SOALAN BELUM SIAP'}
            </span>
            <ArrowRight className={`h-4 w-4 ${isFed || allFed ? 'text-[#451A03]' : 'text-white'}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
