import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  ArrowLeft,
  ArrowRight,
  Star,
  Sparkles,
  CheckCircle2,
  Lightbulb,
  KeyRound,
  Map as MapIcon,
  Award,
  Search,
} from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ConfettiAndStarsBurst, ZooAmbientLayer } from './ZooAmbientLayer';
import { ZooBookIconButton } from './ZooAnimalBookOverlay';

type Level3AnimalId = 'rusa' | 'kuda' | 'arnab' | 'gajah' | 'harimau';

interface HiddenLetterSpot {
  id: string;
  letter: string;
  /** Position in % inside the full-screen zoo habitat */
  x: number;
  y: number;
  rotate: number;
  /** Playful bright painted storybook color */
  bg: string;
  border: string;
  text: string;
  shadow: string;
  isDistractor?: boolean;
  /** Subtle peek/crop style so letters feel nestled in nature */
  spotHint: string;
}

interface Level3Question {
  number: number;
  animalId: Level3AnimalId;
  name: string;
  image: string;
  thumbPosition: string;
  actionDesc: string;
  hasWater?: boolean;
  ripplePos?: { left: string; top: string };
  letters: string[];
  /** Custom found phrase per index (e.g. Kuda's first letter says "Bagus, K!") */
  foundPhrases: string[];
  startInstruction: string;
  wrongPhrase: string;
  completePhrase: string;
  hiddenSpots: HiddenLetterSpot[];
}

const WELCOME_INTRO_TEXT =
  'Selamat datang ke Kembara Teropong Zoo! Huruf-huruf nama haiwan sudah menyorok di dalam kawasan zoo. Jom guna teropong awak, cari dan tekan huruf yang betul mengikut turutan!';

const REWARD_TEXT =
  'Tahniah! Awak berjaya menamatkan Kembara Teropong Zoo dan mengeja kesemua nama haiwan! Ini Lencana Emas Penjaga Zoo untuk awak!';

const REWARD_BG_IMAGE = '/src/assets/images/zoo_3d_zookeeper_key_found_1797666493800.jpg';

const PALETTES = {
  gold: { bg: '#FEF08A', border: '#F59E0B', text: '#78350F', shadow: '#B45309' },
  coral: { bg: '#FECACA', border: '#EF4444', text: '#7F1D1D', shadow: '#B91C1C' },
  sky: { bg: '#BAE6FD', border: '#0EA5E9', text: '#0C4A6E', shadow: '#0369A1' },
  mint: { bg: '#BBF7D0', border: '#22C55E', text: '#14532D', shadow: '#15803D' },
  violet: { bg: '#DDD6FE', border: '#8B5CF6', text: '#4C1D95', shadow: '#6D28D9' },
  orange: { bg: '#FED7AA', border: '#F97316', text: '#7C2D12', shadow: '#C2410C' },
  pink: { bg: '#FBCFE8', border: '#EC4899', text: '#831843', shadow: '#BE185D' },
};

// Exact 5 Level 3 animals in requested order: RUSA -> KUDA -> ARNAB -> GAJAH -> HARIMAU
// Uses 5 brand-new unique 3D habitat scenes completely distinct from Level 1 and Level 2!
const QUESTIONS: Level3Question[] = [
  {
    number: 1,
    animalId: 'rusa',
    name: 'RUSA',
    image: '/src/assets/images/l3_hunt_rusa_1797695207441.jpg',
    thumbPosition: '41% 48%',
    actionDesc: 'Seekor rusa berbintik 3D ceria di padang rumput hijau berhampiran pokok besar dan sungai',
    hasWater: true,
    ripplePos: { left: '54%', top: '61%' },
    letters: ['R', 'U', 'S', 'A'],
    foundPhrases: ['Jumpa R!', 'Jumpa U!', 'Jumpa S!', 'Jumpa A!'],
    startInstruction:
      'Lihat, ada Rusa di padang rumput! Mari cari huruf R, U, S, A yang menyorok untuk eja namanya!',
    wrongPhrase:
      'Opps, bukan huruf itu! Cuba lihat petak yang menyala di atas, kita cari huruf seterusnya ya.',
    completePhrase: 'Hebat! R – U – S – A… RUSA! Awak berjaya jumpa semua huruf!',
    hiddenSpots: [
      { id: 'r1-R', letter: 'R', x: 11, y: 80, rotate: -9, ...PALETTES.orange, spotHint: 'celah rumput' },
      { id: 'r1-U', letter: 'U', x: 77, y: 42, rotate: 9, ...PALETTES.gold, spotHint: 'batang pokok' },
      { id: 'r1-S', letter: 'S', x: 84, y: 63, rotate: -6, ...PALETTES.sky, spotHint: 'atas batu' },
      { id: 'r1-A', letter: 'A', x: 20, y: 69, rotate: 7, ...PALETTES.pink, spotHint: 'semak bunga' },
      { id: 'r1-d1', letter: 'M', x: 68, y: 26, rotate: 10, ...PALETTES.violet, isDistractor: true, spotHint: 'dahan pokok' },
      { id: 'r1-d2', letter: 'K', x: 56, y: 66, rotate: -8, ...PALETTES.mint, isDistractor: true, spotHint: 'tepi sungai' },
    ],
  },
  {
    number: 2,
    animalId: 'kuda',
    name: 'KUDA',
    image: '/src/assets/images/l3_hunt_kuda_1797695207651.jpg',
    thumbPosition: '54% 40%',
    actionDesc: 'Seekor kuda coklat 3D berlari ceria di hadapan kandang kayu berbumbung jingga dan pagar zoo',
    hasWater: false,
    letters: ['K', 'U', 'D', 'A'],
    foundPhrases: ['Bagus, K!', 'Jumpa U!', 'Jumpa D!', 'Jumpa A!'],
    startInstruction:
      'Wah, Kuda sedang berlari! Jom teropong dan tekan huruf K, U, D, A ikut turutan!',
    wrongPhrase:
      'Eh, belum tepat! Cuba intai di celah pagar atau semak untuk cari huruf yang betul.',
    completePhrase: 'Syabas! K – U – D – A… KUDA! Lajunya awak cari huruf!',
    hiddenSpots: [
      { id: 'r2-K', letter: 'K', x: 12, y: 55, rotate: -9, ...PALETTES.gold, spotHint: 'pagar kayu' },
      { id: 'r2-U', letter: 'U', x: 71, y: 29, rotate: 6, ...PALETTES.sky, spotHint: 'bumbung kandang' },
      { id: 'r2-D', letter: 'D', x: 14, y: 78, rotate: 8, ...PALETTES.mint, spotHint: 'dalam semak' },
      { id: 'r2-A', letter: 'A', x: 80, y: 68, rotate: -7, ...PALETTES.coral, spotHint: 'tepi baldi air' },
      { id: 'r2-d1', letter: 'B', x: 92, y: 58, rotate: 9, ...PALETTES.orange, isDistractor: true, spotHint: 'jerami' },
      { id: 'r2-d2', letter: 'O', x: 15, y: 31, rotate: -8, ...PALETTES.violet, isDistractor: true, spotHint: 'pokok' },
    ],
  },
  {
    number: 3,
    animalId: 'arnab',
    name: 'ARNAB',
    image: '/src/assets/images/l3_hunt_arnab_1797695208426.jpg',
    thumbPosition: '63% 50%',
    actionDesc: 'Seekor arnab putih gebu 3D tersenyum di tepi lubang tanah berbunga dan lobak merah segar',
    hasWater: false,
    letters: ['A', 'R', 'N', 'A', 'B'],
    foundPhrases: ['Jumpa A!', 'Jumpa R!', 'Jumpa N!', 'Jumpa A!', 'Jumpa B!'],
    startInstruction:
      'Comelnya Arnab ini! Cuba cari lima huruf yang menyorok: A, R, N, A, B!',
    wrongPhrase:
      'Alamak, tersilap tekan! Tengok petunjuk di petak atas dan cari huruf yang sama ya.',
    completePhrase:
      'Pandainya! A – R – N – A – B… ARNAB! Arnab pun melompat gembira!',
    hiddenSpots: [
      { id: 'r3-A1', letter: 'A', x: 41, y: 52, rotate: -7, ...PALETTES.pink, spotHint: 'tepi lubang tanah' },
      { id: 'r3-R', letter: 'R', x: 89, y: 74, rotate: 9, ...PALETTES.orange, spotHint: 'lobak merah' },
      { id: 'r3-N', letter: 'N', x: 11, y: 65, rotate: -8, ...PALETTES.mint, spotHint: 'celah daun' },
      { id: 'r3-A2', letter: 'A', x: 32, y: 80, rotate: 6, ...PALETTES.gold, spotHint: 'batu bulat' },
      { id: 'r3-B', letter: 'B', x: 85, y: 32, rotate: -7, ...PALETTES.sky, spotHint: 'bawah pokok' },
      { id: 'r3-d1', letter: 'P', x: 24, y: 60, rotate: 10, ...PALETTES.violet, isDistractor: true, spotHint: 'bunga' },
      { id: 'r3-d2', letter: 'T', x: 15, y: 28, rotate: -6, ...PALETTES.coral, isDistractor: true, spotHint: 'dahan' },
    ],
  },
  {
    number: 4,
    animalId: 'gajah',
    name: 'GAJAH',
    image: '/src/assets/images/l3_hunt_gajah_1797695209519.jpg',
    thumbPosition: '45% 47%',
    actionDesc: 'Seekor anak gajah 3D ceria mengangkat belalai di tepi kolam air jernih dan pokok pisang',
    hasWater: true,
    ripplePos: { left: '58%', top: '61%' },
    letters: ['G', 'A', 'J', 'A', 'H'],
    foundPhrases: ['Jumpa G!', 'Jumpa A!', 'Jumpa J!', 'Jumpa A!', 'Jumpa H!'],
    startInstruction:
      'Besarnya Gajah ini! Jom bantu Penjaga Zoo cari huruf G, A, J, A, H di sekeliling kandang!',
    wrongPhrase:
      'Bukan yang itu sayang. Cuba gerakkan teropong ke arah kolam atau pokok pisang!',
    completePhrase: 'Tahniah! G – A – J – A – H… GAJAH! Semua huruf sudah dijumpai!',
    hiddenSpots: [
      { id: 'r4-G', letter: 'G', x: 68, y: 81, rotate: -8, ...PALETTES.sky, spotHint: 'tepi kolam air' },
      { id: 'r4-A1', letter: 'A', x: 82, y: 34, rotate: 7, ...PALETTES.gold, spotHint: 'daun pisang' },
      { id: 'r4-J', letter: 'J', x: 12, y: 40, rotate: -6, ...PALETTES.orange, spotHint: 'batang pokok besar' },
      { id: 'r4-A2', letter: 'A', x: 20, y: 81, rotate: 6, ...PALETTES.pink, spotHint: 'batu kelabu' },
      { id: 'r4-H', letter: 'H', x: 88, y: 72, rotate: -7, ...PALETTES.mint, spotHint: 'rumpun lalang' },
      { id: 'r4-d1', letter: 'L', x: 30, y: 38, rotate: 9, ...PALETTES.violet, isDistractor: true, spotHint: 'pondok' },
      { id: 'r4-d2', letter: 'E', x: 87, y: 55, rotate: -9, ...PALETTES.coral, isDistractor: true, spotHint: 'batu kanan' },
    ],
  },
  {
    number: 5,
    animalId: 'harimau',
    name: 'HARIMAU',
    image: '/src/assets/images/l3_hunt_harimau_1797695210923.jpg',
    thumbPosition: '41% 52%',
    actionDesc: 'Seekor harimau belang 3D ceria berdiri megah di hutan buluh hijau berhampiran sungai dan batu besar',
    hasWater: true,
    ripplePos: { left: '58%', top: '70%' },
    letters: ['H', 'A', 'R', 'I', 'M', 'A', 'U'],
    foundPhrases: [
      'Jumpa H!',
      'Jumpa A!',
      'Jumpa R!',
      'Jumpa I!',
      'Jumpa M!',
      'Jumpa A!',
      'Jumpa U!',
    ],
    startInstruction:
      'Ini cabaran terakhir kita—Harimau! Ada tujuh huruf menyorok: H, A, R, I, M, A, U. Jom cari satu per satu!',
    wrongPhrase:
      'Sikit lagi! Jangan keliru, ikut giliran petak yang menyala di atas skrin ya.',
    completePhrase:
      'Luar biasa! H – A – R – I – M – A – U… HARIMAU! Awak memang Penjaga Zoo yang hebat!',
    hiddenSpots: [
      { id: 'r5-H', letter: 'H', x: 12, y: 42, rotate: -7, ...PALETTES.orange, spotHint: 'celah buluh' },
      { id: 'r5-A1', letter: 'A', x: 75, y: 44, rotate: 9, ...PALETTES.gold, spotHint: 'batu besar' },
      { id: 'r5-R', letter: 'R', x: 88, y: 26, rotate: -8, ...PALETTES.pink, spotHint: 'dahan pokok' },
      { id: 'r5-I', letter: 'I', x: 60, y: 69, rotate: 5, ...PALETTES.sky, spotHint: 'tepi sungai' },
      { id: 'r5-M', letter: 'M', x: 77, y: 67, rotate: -6, ...PALETTES.mint, spotHint: 'semak tinggi' },
      { id: 'r5-A2', letter: 'A', x: 90, y: 78, rotate: 7, ...PALETTES.coral, spotHint: 'akar pokok' },
      { id: 'r5-U', letter: 'U', x: 18, y: 80, rotate: -7, ...PALETTES.violet, spotHint: 'kayu tumbang' },
      { id: 'r5-d1', letter: 'S', x: 24, y: 27, rotate: 10, ...PALETTES.gold, isDistractor: true, spotHint: 'puncak buluh' },
      { id: 'r5-d2', letter: 'O', x: 66, y: 49, rotate: -10, ...PALETTES.sky, isDistractor: true, spotHint: 'tepi batu' },
    ],
  },
];

interface Level3SpellingGameProps {
  onBackToMap: () => void;
  onCompleteLevel3: () => void;
  onOpenExit: () => void;
  onOpenBook?: () => void;
}

export function Level3SpellingGame({
  onBackToMap,
  onCompleteLevel3,
  onOpenExit,
  onOpenBook,
}: Level3SpellingGameProps) {
  const [phase, setPhase] = useState<'PLAY' | 'REWARD'>('PLAY');
  const [activeIndex, setActiveIndex] = useState(0);
  // Track which hiddenSpot ids were collected per question index
  const [foundSpotIdsMap, setFoundSpotIdsMap] = useState<Record<number, string[]>>({});
  const [solvedMap, setSolvedMap] = useState<Record<number, boolean>>({});
  const [hintSpotId, setHintSpotId] = useState<string | null>(null);
  const [wrongSpotId, setWrongSpotId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'encourage' | 'intro'; text: string } | null>(null);
  const [flyingLetter, setFlyingLetter] = useState<{
    key: number;
    letter: string;
    startX: number;
    startY: number;
    color: string;
    border: string;
    text: string;
  } | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [scopeActive, setScopeActive] = useState(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  const timersRef = useRef<number[]>([]);
  const idleHintTimerRef = useRef<number | null>(null);

  const current = QUESTIONS[activeIndex];
  const foundIds = foundSpotIdsMap[activeIndex] ?? [];
  const isSolved = Boolean(solvedMap[activeIndex]);
  const totalSolved = Object.values(solvedMap).filter(Boolean).length;
  const allSolved = totalSolved === QUESTIONS.length;
  const nextSlotIndex = foundIds.length;
  const targetLetter = isSolved ? '' : current.letters[nextSlotIndex] ?? '';

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const resetIdleHint = () => {
    if (idleHintTimerRef.current !== null) {
      window.clearTimeout(idleHintTimerRef.current);
      idleHintTimerRef.current = null;
    }
    if (phase !== 'PLAY' || isSolved) return;
    idleHintTimerRef.current = window.setTimeout(() => {
      const nextSpot = current.hiddenSpots.find(
        (s) => !s.isDistractor && !foundIds.includes(s.id) && s.letter === targetLetter
      );
      if (nextSpot) {
        setHintSpotId(nextSpot.id);
      }
    }, 7000);
  };

  // Preload all 5 unique Level 3 habitat images + reward bg
  useEffect(() => {
    QUESTIONS.forEach((q) => {
      const img = new Image();
      img.src = q.image;
    });
    const rewardImg = new Image();
    rewardImg.src = REWARD_BG_IMAGE;
    return () => {
      clearTimers();
      if (idleHintTimerRef.current !== null) {
        window.clearTimeout(idleHintTimerRef.current);
      }
    };
  }, []);

  // Announce welcome/question prompt on entry + prefetch letter-finding phrases & next question
  useEffect(() => {
    if (phase !== 'PLAY') return;
    clearTimers();
    setHintSpotId(null);
    setWrongSpotId(null);
    setFlyingLetter(null);

    if (!solvedMap[activeIndex]) {
      const introText =
        activeIndex === 0
          ? 'Selamat datang ke Teropong Zoo! Ada Rusa kat padang rumput tu, jom cari huruf R, U, S, A yang menyorok ikut turutan!'
          : current.startInstruction;
      setFeedback({ type: 'intro', text: current.startInstruction });
      const t = window.setTimeout(() => {
        soundEngine.speakZookeeper(introText);
      }, 180);
      timersRef.current.push(t);
    } else {
      setFeedback({ type: 'ok', text: current.completePhrase });
    }

    const nextQ = QUESTIONS[activeIndex + 1];
    soundEngine.prefetch([
      ...current.foundPhrases,
      current.wrongPhrase,
      current.completePhrase,
      nextQ ? nextQ.startInstruction : REWARD_TEXT,
    ]);
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, phase]);

  // Restart idle auto-hint whenever target letter changes
  useEffect(() => {
    resetIdleHint();
    return () => {
      if (idleHintTimerRef.current !== null) {
        window.clearTimeout(idleHintTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, foundIds.length, phase, isSolved]);

  // Reward narration when completing all 5 animals + prefetch Finale sequence lines
  useEffect(() => {
    if (phase === 'REWARD') {
      const t = window.setTimeout(() => {
        soundEngine.playFanfare();
        soundEngine.speakZookeeper(REWARD_TEXT);
      }, 180);
      soundEngine.prefetch([
        'Yeay! Tahniah! Kita berjaya menemui kunci zoo!',
        'Jom kita buka pintu pagar zoo dengan kunci emas ni!',
        'Hore! Pintu pagar zoo dah terbuka luas!',
        'Terima kasih kerana membantu kami! Sampai jumpa lagi!',
      ]);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase]);

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    setPointerPos({ x: e.clientX, y: e.clientY });
  };

  const handleTapHiddenSpot = (spot: HiddenLetterSpot) => {
    if (isSolved || foundIds.includes(spot.id)) return;
    soundEngine.startAmbientMusic();
    setHintSpotId(null);

    if (!spot.isDistractor && spot.letter === targetLetter) {
      const nextFound = [...foundIds, spot.id];
      const nextSlot = foundIds.length;
      setFoundSpotIdsMap((prev) => ({ ...prev, [activeIndex]: nextFound }));
      setWrongSpotId(null);
      setFlyingLetter({
        key: Date.now(),
        letter: spot.letter,
        startX: spot.x,
        startY: spot.y,
        color: spot.bg,
        border: spot.border,
        text: spot.text,
      });
      const clearFly = window.setTimeout(() => setFlyingLetter(null), 620);
      timersRef.current.push(clearFly);

      const foundPhrase = current.foundPhrases[nextSlot] ?? `Jumpa ${spot.letter}!`;

      if (nextFound.length >= current.letters.length) {
        setSolvedMap((prev) => ({ ...prev, [activeIndex]: true }));
        setFeedback({ type: 'ok', text: current.completePhrase });
        setBurstKey((k) => k + 1);
        soundEngine.playCorrect();
        soundEngine.speakThenPlayAnimal(current.completePhrase, current.animalId);
      } else {
        setFeedback({ type: 'ok', text: `${foundPhrase} Seterusnya cari huruf ${current.letters[nextFound.length]}!` });
        soundEngine.playTap();
        soundEngine.speakWord(foundPhrase);
      }
      resetIdleHint();
    } else {
      setWrongSpotId(spot.id);
      setFeedback({ type: 'encourage', text: current.wrongPhrase });
      soundEngine.playWrong();
      soundEngine.speakWord(current.wrongPhrase);
      const t = window.setTimeout(() => setWrongSpotId(null), 550);
      timersRef.current.push(t);
    }
  };

  const handleTriggerHint = () => {
    if (isSolved) return;
    soundEngine.playTap();
    const nextSpot = current.hiddenSpots.find(
      (s) => !s.isDistractor && !foundIds.includes(s.id) && s.letter === targetLetter
    );
    if (nextSpot) {
      setHintSpotId(nextSpot.id);
      setFeedback({
        type: 'intro',
        text: `Petunjuk! Intai huruf ${targetLetter} yang bersinar di ${nextSpot.spotHint}!`,
      });
      soundEngine.speakWord(
        `Petunjuk! Cuba cari huruf ${targetLetter} di ${nextSpot.spotHint}.`
      );
    }
  };

  const handlePrev = () => {
    if (activeIndex <= 0) return;
    soundEngine.playTap();
    setActiveIndex((i) => i - 1);
  };

  const handleNext = () => {
    soundEngine.playTap();
    if (allSolved) {
      setPhase('REWARD');
      return;
    }
    if (activeIndex < QUESTIONS.length - 1) {
      setActiveIndex((i) => i + 1);
    } else {
      const firstUnsolved = QUESTIONS.findIndex((_, idx) => !solvedMap[idx]);
      if (firstUnsolved !== -1) {
        setActiveIndex(firstUnsolved);
      } else {
        setPhase('REWARD');
      }
    }
  };

  // ==============================================================
  // REWARD SCREEN: LENCANA EMAS PENJAGA ZOO -> LAUNCH FINALE
  // ==============================================================
  if (phase === 'REWARD') {
    return (
      <div className="fixed inset-0 z-20 flex h-dvh w-screen flex-col items-center justify-end overflow-hidden bg-[#14532D] p-4 sm:p-6 select-none">
        <img
          src={REWARD_BG_IMAGE}
          alt="Penjaga zoo tersenyum gembira memegang kunci emas zoo"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent"
        />

        <ConfettiAndStarsBurst count={55} />

        {/* Compact Reward Badge & Dialog Bar tucked cleanly at bottom so zookeeper's smiling face stays visible! */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 flex w-full max-w-3xl flex-col items-center gap-3 rounded-[2rem] border-4 border-[#FDE047] bg-[#FFFDF5]/95 px-5 py-4 text-center shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:flex-row sm:px-6 sm:py-4 sm:text-left"
        >
          <div className="flex shrink-0 flex-col items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#451A03] shadow-[0_6px_0_#92400E,0_0_24px_rgba(253,224,71,0.85)] sm:h-20 sm:w-20">
              <Award className="h-9 w-9 sm:h-11 sm:w-11" />
            </div>
            <div className="mt-1 flex items-center gap-0.5">
              {QUESTIONS.map((q) => (
                <Star key={q.number} className="h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]" />
              ))}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-[#15803D] px-3 py-0.5 font-display text-[11px] font-extrabold text-white">
                LENCANA EMAS PENJAGA ZOO
              </span>
              <button
                type="button"
                onClick={() => soundEngine.speakZookeeper(REWARD_TEXT)}
                aria-label="Ulang suara tahniah"
                className="btn-3d-amber flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="font-display text-sm font-bold leading-snug text-[#1F2A1E] sm:text-base">
              {personalizeZookeeperText(REWARD_TEXT, soundEngine.getPlayerName())}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 sm:justify-start">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onOpenExit();
                }}
                className="btn-3d-yellow animate-glow-yellow inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2 font-display text-sm font-extrabold sm:text-base"
              >
                <KeyRound className="h-4 w-4 text-[#451A03]" />
                <span>BUKA PINTU ZOO!</span>
                <ArrowRight className="h-4 w-4 text-[#451A03]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onCompleteLevel3();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#15803D] bg-white px-4 py-2 font-display text-xs font-bold text-[#15803D] shadow hover:bg-[#DCFCE7] sm:text-sm"
              >
                <MapIcon className="h-4 w-4" />
                <span>Kembali ke Peta</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==============================================================
  // PLAY STAGE: KEMBARA TEROPONG ZOO (HIDDEN-LETTER HUNT)
  // ==============================================================
  const isLongWord = current.letters.length >= 7;

  return (
    <div
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => setPointerPos(null)}
      className="fixed inset-0 z-20 h-dvh w-screen overflow-hidden bg-[#14532D] select-none"
    >
      {/* Pre-mounted crisp 3D habitat backgrounds */}
      {QUESTIONS.map((q, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <img
            key={q.animalId}
            src={q.image}
            alt={isCurrent ? q.actionDesc : ''}
            aria-hidden={!isCurrent}
            referrerPolicy="no-referrer"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
              isCurrent ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />
        );
      })}

      {/* Living river ripple on Rusa habitat */}
      {current.hasWater && current.ripplePos && (
        <motion.span
          aria-hidden="true"
          style={{ left: current.ripplePos.left, top: current.ripplePos.top }}
          animate={{ scale: [0.5, 2.0], opacity: [0.52, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
          className="pointer-events-none absolute z-[2] h-6 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80"
        />
      )}

      <ZooAmbientLayer hasWater={Boolean(current.hasWater)} />

      {/* Optional Binocular Vignette Overlay when user activates Teropong focus lens */}
      {scopeActive && pointerPos && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 135px at ${pointerPos.x}px ${pointerPos.y}px, transparent 0%, transparent 72%, rgba(8,24,14,0.68) 100%)`,
          }}
          className="pointer-events-none fixed inset-0 z-[15]"
        />
      )}

      {/* Subtle top & bottom readability scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/48 via-black/18 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/52 via-black/18 to-transparent"
      />

      {burstKey > 0 && <ConfettiAndStarsBurst key={burstKey} count={48} />}

      {/* Hidden Bright Storybook Letters Nestled Across the Zoo Scenery */}
      <div className="absolute inset-0 z-[18]">
        {current.hiddenSpots.map((spot) => {
          const isFound = foundIds.includes(spot.id);
          const isHint = hintSpotId === spot.id;
          const isWrong = wrongSpotId === spot.id;
          if (isFound) return null;

          return (
            <motion.button
              key={spot.id}
              type="button"
              onClick={() => handleTapHiddenSpot(spot)}
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                backgroundColor: spot.bg,
                borderColor: spot.border,
                color: spot.text,
                boxShadow: `0 6px 0 ${spot.shadow}, 0 12px 22px rgba(0,0,0,0.38)`,
                rotate: `${spot.rotate}deg`,
              }}
              animate={
                isWrong
                  ? { x: [0, -8, 8, -5, 5, 0], scale: 1 }
                  : isHint
                    ? { scale: [1, 1.24, 1.08, 1.24, 1], y: [0, -6, 0] }
                    : { scale: 1, y: 0, x: 0 }
              }
              transition={
                isHint
                  ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.28 }
              }
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.92 }}
              aria-label={`Huruf ${spot.letter}`}
              className={`group absolute flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-2xl border-4 font-display text-3xl font-black transition-transform sm:h-16 sm:w-16 sm:text-4xl ${
                isHint ? 'z-[19] ring-6 ring-[#FEF08A]' : 'opacity-92 hover:opacity-100'
              }`}
            >
              <span>{spot.letter}</span>
              {isHint && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-3xl border-4 border-dashed border-[#FDE047] shadow-[0_0_24px_#FDE047]"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Flying Collected Letter Animation up toward the top slot bar */}
      <AnimatePresence>
        {flyingLetter && (
          <motion.div
            key={flyingLetter.key}
            initial={{
              left: `${flyingLetter.startX}%`,
              top: `${flyingLetter.startY}%`,
              scale: 1.15,
              opacity: 1,
            }}
            animate={{
              left: '50%',
              top: '10%',
              scale: 1.35,
              opacity: 0.95,
            }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: flyingLetter.color,
              borderColor: flyingLetter.border,
              color: flyingLetter.text,
            }}
            className="pointer-events-none fixed z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border-4 font-display text-3xl font-black shadow-2xl"
          >
            {flyingLetter.letter}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Binocular Lens Ring following cursor when Teropong mode is toggled ON */}
      {scopeActive && pointerPos && (
        <div
          aria-hidden="true"
          style={{ left: pointerPos.x, top: pointerPos.y }}
          className="pointer-events-none fixed z-[21] h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2 rounded-full border-6 border-[#FDE047]/90 shadow-[0_0_0_4px_rgba(69,26,3,0.75),inset_0_0_24px_rgba(253,224,71,0.22)]"
        />
      )}

      {/* TOP HUD: Nav Buttons + Small Welcome Subtitle + Spelling Guide Slots + Progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col items-center gap-1 px-3 pt-2 sm:px-4 sm:pt-2.5">
        {/* Row 1: Left nav | Tiny welcome sentence | Right stars (clears global Muzik button!) */}
        <div className="flex w-full items-center justify-between gap-2 sm:pr-44">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onBackToMap();
              }}
              className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFDF5]/92 px-3 py-1.5 font-display text-xs font-bold text-[#1F2A1E] shadow-lg backdrop-blur-sm hover:bg-white sm:px-3.5 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 text-[#15803D]" />
              <span>Peta Zoo</span>
            </button>
            {onOpenBook && <ZooBookIconButton onClick={onOpenBook} />}
          </div>

          {/* Small welcome instruction sentence requested at top */}
          <p className="hidden max-w-[680px] flex-1 text-center font-display text-[10px] font-bold leading-tight text-[#FEF08A] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] md:block lg:text-[11px]">
            {WELCOME_INTRO_TEXT}
          </p>

          <div className="pointer-events-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFBEB]/92 p-1 font-display text-xs font-bold text-[#92400E] shadow-lg backdrop-blur-sm max-sm:mr-14 sm:gap-1.5 sm:px-2">
            {QUESTIONS.map((q, idx) => {
              const done = Boolean(solvedMap[idx]);
              const active = idx === activeIndex;
              return (
                <button
                  key={q.number}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Pergi ke haiwan ${q.number}: ${q.name}`}
                  className={`flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                    done
                      ? 'border-[#86EFAC] bg-[#15803D] text-white'
                      : active
                        ? 'border-[#F59E0B] bg-[#FDE047] text-[#451A03]'
                        : 'border-[#FCD34D]/60 bg-white text-[#92400E]'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : q.number}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Compact Top Spelling Guide Panel (Thumbnail + Blinking Ghost Slots) */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-3xl border-3 border-[#FDE047] bg-[#14532D]/88 px-3 py-1.5 shadow-2xl backdrop-blur-sm sm:gap-3 sm:px-4">
          <img
            src={current.image}
            alt={current.name}
            referrerPolicy="no-referrer"
            style={{ objectPosition: current.thumbPosition }}
            className="h-9 w-9 shrink-0 rounded-full border-2 border-white object-cover shadow sm:h-11 sm:w-11"
          />

          <div className="flex items-center gap-1 sm:gap-1.5">
            {current.letters.map((letter, idx) => {
              const isFilled = idx < foundIds.length || isSolved;
              const isTarget = !isSolved && idx === nextSlotIndex;

              return (
                <motion.div
                  key={`${current.number}-slot-${idx}`}
                  animate={
                    isTarget
                      ? { scale: [1, 1.12, 1], y: [0, -2, 0] }
                      : isFilled
                        ? { scale: [0.85, 1.14, 1] }
                        : { scale: 1, y: 0 }
                  }
                  transition={
                    isTarget
                      ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.3 }
                  }
                  className={`flex items-center justify-center rounded-xl border-3 font-display font-black shadow ${
                    isLongWord
                      ? 'h-9 w-8 text-lg sm:h-10 sm:w-9 sm:text-xl'
                      : 'h-10 w-9 text-xl sm:h-11 sm:w-10 sm:text-2xl'
                  } ${
                    isFilled
                      ? 'border-[#86EFAC] bg-[#22C55E] text-white'
                      : isTarget
                        ? 'border-[#FDE047] bg-[#FEF08A] text-[#92400E]/45 ring-4 ring-[#FDE047]/65'
                        : 'border-dashed border-white/65 bg-white/15 text-transparent'
                  }`}
                >
                  {isFilled ? letter : isTarget ? letter : '_'}
                </motion.div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              isSolved
                ? soundEngine.speakThenPlayAnimal(current.completePhrase, current.animalId)
                : soundEngine.speakWord(current.startInstruction)
            }
            aria-label="Bacakan arahan haiwan ini"
            className="btn-3d-amber flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full sm:h-9 sm:w-9"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        {/* Row 3: Ultra-slim feedback / prompt pill */}
        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div
              key={feedback.text}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`pointer-events-auto inline-flex max-w-[92vw] items-center gap-2 rounded-full border-2 border-white/90 px-3.5 py-0.5 text-center font-display text-[11px] font-bold text-white shadow-lg sm:max-w-2xl sm:text-xs ${
                feedback.type === 'encourage'
                  ? 'bg-[#DC2626]/92'
                  : feedback.type === 'ok'
                    ? 'bg-[#15803D]/95'
                    : 'bg-black/55 backdrop-blur-sm text-[#FEF08A]'
              }`}
            >
              <span>{personalizeZookeeperText(feedback.text, soundEngine.getPlayerName())}</span>
              <button
                type="button"
                onClick={() =>
                  isSolved && feedback.type === 'ok'
                    ? soundEngine.speakThenPlayAnimal(current.completePhrase, current.animalId)
                    : soundEngine.speakZookeeper(feedback.text)
                }
                aria-label="Dengar semula penyataan ini"
                className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FEF08A] text-[#78350F] shadow hover:bg-[#FDE047]"
              >
                <Volume2 className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM CONTROLS: Petunjuk + Teropong Toggle + Prev / Next */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-center gap-2 px-3 pb-3 sm:gap-3 sm:pb-4">
        <button
          type="button"
          onClick={handleTriggerHint}
          disabled={isSolved}
          className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#FEF08A] bg-[#B45309]/92 px-4 py-1.5 font-display text-xs font-bold text-white shadow-[0_4px_0_#78350F] hover:bg-[#D97706] disabled:cursor-default disabled:opacity-45 sm:px-5 sm:py-2 sm:text-sm"
        >
          <Lightbulb className="h-4 w-4 text-[#FDE047]" />
          <span>Petunjuk</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setScopeActive((v) => !v);
          }}
          className={`pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 py-1.5 font-display text-xs font-bold shadow-lg sm:px-5 sm:py-2 sm:text-sm ${
            scopeActive
              ? 'border-[#FDE047] bg-[#15803D] text-[#FEF08A] shadow-[0_4px_0_#0B3A1E]'
              : 'border-white/90 bg-white/92 text-[#1F2A1E] hover:bg-white'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>{scopeActive ? 'Tutup Teropong' : 'Guna Teropong'}</span>
        </button>

        {activeIndex > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-white/90 bg-white/92 px-4 py-1.5 font-display text-xs font-bold text-[#1F2A1E] shadow-lg hover:bg-white sm:px-5 sm:py-2 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#15803D]" />
            <span>Sebelum</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleNext}
          className={`pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 py-1.5 font-display text-xs font-bold transition-transform hover:scale-105 sm:px-7 sm:py-2 sm:text-base ${
            isSolved || allSolved
              ? 'btn-3d-yellow animate-glow-yellow'
              : 'border-2 border-white/85 bg-[#15803D]/92 text-white shadow-[0_4px_0_#0B3A1E] hover:bg-[#15803D]'
          }`}
        >
          <Sparkles className={`h-4 w-4 ${isSolved || allSolved ? 'text-[#B45309]' : 'text-[#FEF08A]'}`} />
          <span>
            {allSolved
              ? 'AMBIL LENCANA EMAS!'
              : activeIndex < QUESTIONS.length - 1
                ? isSolved
                  ? `HAIWAN SETERUSNYA (${activeIndex + 2}/${QUESTIONS.length})`
                  : `LANGKAU (${activeIndex + 2}/${QUESTIONS.length})`
                : !isSolved
                  ? 'LENGKAPKAN 5/5'
                  : 'SEMAK BELUM SIAP'}
          </span>
          <ArrowRight className={`h-4 w-4 ${isSolved || allSolved ? 'text-[#451A03]' : 'text-white'}`} />
        </button>
      </div>
    </div>
  );
}
