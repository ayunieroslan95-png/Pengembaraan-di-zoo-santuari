import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  ArrowRight,
  ArrowLeft,
  Star,
  Sparkles,
  CheckCircle2,
  Hand,
} from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ConfettiAndStarsBurst, ZooAmbientLayer } from './ZooAmbientLayer';
import { ZookeeperTransitionModal } from './ZookeeperTransitionModal';
import { ZooBookIconButton } from './ZooAnimalBookOverlay';
import { CloudSpeechBubble } from './CloudSpeechBubble';

type Level2AnimalId = 'rusa' | 'kuda' | 'arnab' | 'gajah' | 'harimau';

interface PuzzleQuestion {
  number: number;
  animalId: Level2AnimalId;
  name: string;
  image: string;
  actionDesc: string;
  syllables: string[];
  /** Non-solved initial tray order so children actively drag/match pieces */
  trayOrder: number[];
  instruction: string;
  correctPhrase: string;
  wrongPhrase: string;
  hasWater?: boolean;
  accent: string;
  shadow: string;
}

const ZOOKEEPER_PARK_IMAGE = '/src/assets/images/zoo_3d_zookeeper_hero_1797662366190.jpg';
const ZOOKEEPER_WORRIED_IMAGE = '/src/assets/images/zoo_3d_zookeeper_worried_1797665380410.jpg';
const ZOO_PUZZLE_WALLPAPER = '/src/assets/images/zoo_puzzle_wallpaper_3d_1797690173769.jpg';

const INTRO_SPEECH =
  'Alamak, gambar haiwan zoo ni dah terpisah kepada empat kepingan! Jom seret dan cantumkan kesemua empat kepingan kat sebelah kanan tu untuk tengok haiwan apa ni!';

const OUTRO_SPEECH =
  'Wah, tahniah! Hebat betul lah dah berjaya siapkan semua puzzle haiwan ni! Lepas ni jom kita cuba eja nama haiwan pulak ya!';

const TOTAL_PUZZLE_PIECES = 4;

// Exact 5 Level 2 4-Piece (2x2: 2 atas, 2 bawah) Animal Picture Puzzles:
// 1. Rusa (RU + SA)
// 2. Kuda (KU + DA)
// 3. Arnab (AR + NAB)
// 4. Gajah (GA + JAH)
// 5. Harimau (HA + RI + MAU)
const QUESTIONS: PuzzleQuestion[] = [
  {
    number: 1,
    animalId: 'rusa',
    name: 'RUSA',
    image: '/src/assets/images/puz_3d_rusa_side_1797689731868.jpg',
    actionDesc: 'Seekor rusa berbintik 3D berdiri gagah dengan tanduk cantik menghadap kiri',
    syllables: ['RU', 'SA'],
    trayOrder: [3, 1, 0, 2],
    instruction: 'Haiwan ini ada tanduk yang cantik! Cantumkan 4 kepingan puzzle Rusa (2 atas, 2 bawah)!',
    correctPhrase: 'Hebat! RU – SA… RUSA! Lihat, gambar Rusa sudah siap!',
    wrongPhrase: 'Opps, bukan di situ tempatnya. Cuba lihat bentuk gambar dan padankan semula ya!',
    hasWater: false,
    accent: '#B45309',
    shadow: '#78350F',
  },
  {
    number: 2,
    animalId: 'kuda',
    name: 'KUDA',
    image: '/src/assets/images/puz_3d_kuda_1797689699478.jpg',
    actionDesc: 'Seekor kuda coklat 3D berlari laju ceria seorang diri di padang rumput hijau',
    syllables: ['KU', 'DA'],
    trayOrder: [2, 0, 3, 1],
    instruction: 'Haiwan ini suka berlari laju! Cantumkan 4 kepingan puzzle Kuda hingga lengkap!',
    correctPhrase: 'Syabas! KU – DA… KUDA! Wah, cantiknya gambar Kuda!',
    wrongPhrase: 'Eh, belum tepat lagi. Cuba gerakkan kepingan puzzle ke kotak yang betul!',
    accent: '#9A3412',
    shadow: '#5C1D07',
  },
  {
    number: 3,
    animalId: 'arnab',
    name: 'ARNAB',
    image: '/src/assets/images/puz_3d_arnab_1797689698700.jpg',
    actionDesc: 'Seekor arnab putih gebu bertelinga panjang sedang melompat riang di taman bunga',
    syllables: ['AR', 'NAB'],
    trayOrder: [1, 3, 2, 0],
    instruction: 'Tengok telinga panjangnya! Jom cantumkan 4 kepingan puzzle Arnab menjadi gambar lengkap!',
    correctPhrase: 'Pandainya! AR – NAB… ARNAB! Comelnya Arnab ini!',
    wrongPhrase: 'Alamak, tersilap kotak! Cuba tengok bentuk telinga Arnab dan cuba lagi ya.',
    accent: '#15803D',
    shadow: '#0B3A1E',
  },
  {
    number: 4,
    animalId: 'gajah',
    name: 'GAJAH',
    image: '/src/assets/images/puz_3d_gajah_1797689700331.jpg',
    actionDesc: 'Seekor gajah besar 3D tersenyum sambil mengangkat belalai memegang ranting daun hijau',
    syllables: ['GA', 'JAH'],
    trayOrder: [3, 0, 1, 2],
    instruction: 'Haiwan ini besar dan ada belalai panjang! Cantumkan 4 kepingan puzzle Gajah sekarang!',
    correctPhrase: 'Tahniah! GA – JAH… GAJAH! Gajah pun angkat belalai tanda gembira!',
    wrongPhrase: 'Bukan yang itu. Cuba cari bahagian kepala, kaki atau badan Gajah yang sepadan!',
    accent: '#0284C7',
    shadow: '#075985',
  },
  {
    number: 5,
    animalId: 'harimau',
    name: 'HARIMAU',
    image: '/src/assets/images/puz_3d_harimau_clean_1797689716016.jpg',
    actionDesc: 'Seekor harimau belang 3D tersenyum berjalan gagah di padang rumput hijau',
    syllables: ['HA', 'RI', 'MAU'],
    trayOrder: [2, 3, 0, 1],
    instruction: 'Wah, ini cabaran terakhir! Cantumkan 4 kepingan puzzle Harimau hingga siap!',
    correctPhrase: 'Luar biasa! HA – RI – MAU… HARIMAU! Awak berjaya siapkan semua puzzle!',
    wrongPhrase: 'Sikit lagi! Cuba lihat bahagian atas dan bawah gambar Harimau dengan teliti ya.',
    hasWater: false,
    accent: '#C2410C',
    shadow: '#7C2D12',
  },
];

// Virtual board coordinate space (16:9 ratio) for razor-sharp 2x2 interlocking jigsaw geometry
const BOARD_W = 900;
const BOARD_H = 506;
const HALF_W = BOARD_W / 2;
const HALF_H = BOARD_H / 2;
const JIGSAW_TAB_DEPTH = 34;

/**
 * Generates an authentic classic 2x2 (4-piece: 2 top, 2 bottom) interlocking jigsaw SVG path:
 * 0 = Top-Left, 1 = Top-Right, 2 = Bottom-Left, 3 = Bottom-Right.
 * Forward & reverse Bezier seams are mathematically identical so adjacent pieces lock seamlessly.
 */
function buildJigsawPiecePath(index: number): string {
  const mx = HALF_W;
  const my = HALF_H;
  const r = 18;

  const vNeck = 18;
  const vBulb = 36;
  const hNeck = 28;
  const hBulb = 52;
  const neckIn = 9;
  const bulbOut = JIGSAW_TAB_DEPTH;
  const bulbPeak = bulbOut + 16;

  const vSeamDown = (sx: number, yTop: number, yBot: number, dir: 1 | -1) => {
    const cy = (yTop + yBot) / 2;
    return [
      `L ${sx} ${cy - vNeck}`,
      `C ${sx + dir * neckIn} ${cy - vNeck}, ${sx + dir * 4} ${cy - vBulb}, ${sx + dir * bulbOut} ${cy - vBulb}`,
      `C ${sx + dir * bulbPeak} ${cy - vBulb}, ${sx + dir * bulbPeak} ${cy + vBulb}, ${sx + dir * bulbOut} ${cy + vBulb}`,
      `C ${sx + dir * 4} ${cy + vBulb}, ${sx + dir * neckIn} ${cy + vNeck}, ${sx} ${cy + vNeck}`,
      `L ${sx} ${yBot}`,
    ].join(' ');
  };

  const vSeamUp = (sx: number, yBot: number, yTop: number, dir: 1 | -1) => {
    const cy = (yTop + yBot) / 2;
    return [
      `L ${sx} ${cy + vNeck}`,
      `C ${sx + dir * neckIn} ${cy + vNeck}, ${sx + dir * 4} ${cy + vBulb}, ${sx + dir * bulbOut} ${cy + vBulb}`,
      `C ${sx + dir * bulbPeak} ${cy + vBulb}, ${sx + dir * bulbPeak} ${cy - vBulb}, ${sx + dir * bulbOut} ${cy - vBulb}`,
      `C ${sx + dir * 4} ${cy - vBulb}, ${sx + dir * neckIn} ${cy - vNeck}, ${sx} ${cy - vNeck}`,
      `L ${sx} ${yTop}`,
    ].join(' ');
  };

  const hSeamRight = (sy: number, xLeft: number, xRight: number, dir: 1 | -1) => {
    const cx = (xLeft + xRight) / 2;
    return [
      `L ${cx - hNeck} ${sy}`,
      `C ${cx - hNeck} ${sy + dir * neckIn}, ${cx - hBulb} ${sy + dir * 4}, ${cx - hBulb} ${sy + dir * bulbOut}`,
      `C ${cx - hBulb} ${sy + dir * bulbPeak}, ${cx + hBulb} ${sy + dir * bulbPeak}, ${cx + hBulb} ${sy + dir * bulbOut}`,
      `C ${cx + hBulb} ${sy + dir * 4}, ${cx + hNeck} ${sy + dir * neckIn}, ${cx + hNeck} ${sy}`,
      `L ${xRight} ${sy}`,
    ].join(' ');
  };

  const hSeamLeft = (sy: number, xRight: number, xLeft: number, dir: 1 | -1) => {
    const cx = (xLeft + xRight) / 2;
    return [
      `L ${cx + hNeck} ${sy}`,
      `C ${cx + hNeck} ${sy + dir * neckIn}, ${cx + hBulb} ${sy + dir * 4}, ${cx + hBulb} ${sy + dir * bulbOut}`,
      `C ${cx + hBulb} ${sy + dir * bulbPeak}, ${cx - hBulb} ${sy + dir * bulbPeak}, ${cx - hBulb} ${sy + dir * bulbOut}`,
      `C ${cx - hBulb} ${sy + dir * 4}, ${cx - hNeck} ${sy + dir * neckIn}, ${cx - hNeck} ${sy}`,
      `L ${xLeft} ${sy}`,
    ].join(' ');
  };

  if (index === 0) {
    // Top-Left quadrant (outward right tab + outward bottom tab)
    return [
      `M ${r} 0`,
      `L ${mx} 0`,
      vSeamDown(mx, 0, my, 1),
      hSeamLeft(my, mx, 0, 1),
      `L 0 ${r}`,
      `Q 0 0, ${r} 0`,
      'Z',
    ].join(' ');
  }

  if (index === 1) {
    // Top-Right quadrant (concave left slot + concave bottom slot)
    return [
      `M ${mx} 0`,
      `L ${BOARD_W - r} 0`,
      `Q ${BOARD_W} 0, ${BOARD_W} ${r}`,
      `L ${BOARD_W} ${my}`,
      hSeamLeft(my, BOARD_W, mx, -1),
      vSeamUp(mx, my, 0, 1),
      'Z',
    ].join(' ');
  }

  if (index === 2) {
    // Bottom-Left quadrant (concave top slot + concave right slot)
    return [
      `M 0 ${my}`,
      hSeamRight(my, 0, mx, 1),
      vSeamDown(mx, my, BOARD_H, -1),
      `L ${r} ${BOARD_H}`,
      `Q 0 ${BOARD_H}, 0 ${BOARD_H - r}`,
      `L 0 ${my}`,
      'Z',
    ].join(' ');
  }

  // index === 3: Bottom-Right quadrant (outward top tab + outward left tab)
  return [
    `M ${mx} ${my}`,
    hSeamRight(my, mx, BOARD_W, -1),
    `L ${BOARD_W} ${BOARD_H - r}`,
    `Q ${BOARD_W} ${BOARD_H}, ${BOARD_W - r} ${BOARD_H}`,
    `L ${mx} ${BOARD_H}`,
    vSeamUp(mx, BOARD_H, my, -1),
    'Z',
  ].join(' ');
}

/** Standalone crisp SVG interlocking 2x2 jigsaw piece for tray or floating drag ghost */
function JigsawPieceSvg({
  clipId,
  src,
  alt,
  pieceIndex,
  strokeColor = '#FEF08A',
  strokeWidth = 7,
  className = 'h-full w-full',
}: {
  clipId: string;
  src: string;
  alt: string;
  pieceIndex: number;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
}) {
  const row = Math.floor(pieceIndex / 2);
  const col = pieceIndex % 2;
  const pad = 52;
  const vx = col * HALF_W - pad;
  const vy = row * HALF_H - pad;
  const vw = HALF_W + pad * 2;
  const vh = HALF_H + pad * 2;
  const d = buildJigsawPiecePath(pieceIndex);

  return (
    <svg
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      className={className}
      role="img"
      aria-label={alt}
      style={{ overflow: 'visible', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.42))' }}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#1F2A1E" />
      <image
        href={src}
        x="0"
        y="0"
        width={BOARD_W}
        height={BOARD_H}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clipId})`}
      />
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface DragState {
  pieceIndex: number;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hasMoved: boolean;
  hoverSlotIndex: number | null;
}

interface Level2CompleteNameGameProps {
  onBackToMap: () => void;
  onCompleteLevel2: () => void;
  onAdvanceToLevel3?: () => void;
  onOpenBook?: () => void;
}

export function Level2CompleteNameGame({
  onBackToMap,
  onCompleteLevel2,
  onAdvanceToLevel3,
  onOpenBook,
}: Level2CompleteNameGameProps) {
  const [phase, setPhase] = useState<'INTRO' | 'PLAY' | 'DONE'>('INTRO');
  const [questionIndex, setQuestionIndex] = useState(0);
  // Placed piece indices per question number (e.g., { 1: [0, 1] })
  const [placedMap, setPlacedMap] = useState<Record<number, number[]>>({});
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [shakeSlot, setShakeSlot] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'bad' } | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  /** Rhythmic highlight index while reading syllables after completion (-1 none, -2 full word glow) */
  const [litSyllableIdx, setLitSyllableIdx] = useState<number>(-1);
  const [completedMap, setCompletedMap] = useState<Record<number, boolean>>({});

  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);

  const currentQ = QUESTIONS[questionIndex];
  const placedPieces = placedMap[currentQ.number] ?? [];
  const totalPieces = TOTAL_PUZZLE_PIECES;
  const isSolved = Boolean(completedMap[currentQ.number]);
  const allQuestionsDone = QUESTIONS.every((q) => Boolean(completedMap[q.number]));

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  // Preload zoo wallpaper and all 5 animal puzzle photos immediately
  useEffect(() => {
    const wp = new Image();
    wp.src = ZOO_PUZZLE_WALLPAPER;
    QUESTIONS.forEach((q) => {
      const img = new Image();
      img.src = q.image;
    });
    return () => clearTimers();
  }, []);

  // Intro narration + prefetch first puzzle and snap feedback lines
  useEffect(() => {
    if (phase === 'INTRO') {
      const t = window.setTimeout(() => soundEngine.speakZookeeper(INTRO_SPEECH), 180);
      soundEngine.prefetch([
        QUESTIONS[0].instruction,
        'Betul! Tinggal 3 keping lagi!',
        'Betul! Tinggal 2 keping lagi!',
        'Betul! Tinggal 1 keping lagi!',
        QUESTIONS[0].correctPhrase,
        QUESTIONS[0].wrongPhrase,
      ]);
      return () => window.clearTimeout(t);
    }
    if (phase === 'DONE') {
      soundEngine.prefetch([
        'Selamat datang ke Teropong Zoo! Ada Rusa kat padang rumput tu, jom cari huruf R, U, S, A yang menyorok ikut turutan!',
      ]);
    }
    return undefined;
  }, [phase]);

  // Question narration when entering a new puzzle + prefetch current feedback & next puzzle
  useEffect(() => {
    if (phase !== 'PLAY') return;
    clearTimers();
    setSelectedPiece(null);
    setDragState(null);
    setShakeSlot(null);
    setFeedback(null);
    setShowConfetti(false);
    setLitSyllableIdx(-1);

    if (!completedMap[currentQ.number]) {
      schedule(() => soundEngine.speakZookeeper(currentQ.instruction), 180);
    }

    const nextQ = QUESTIONS[questionIndex + 1];
    soundEngine.prefetch([
      currentQ.correctPhrase,
      currentQ.wrongPhrase,
      ...currentQ.syllables.map((s) => `${s.toLowerCase()}!`),
      nextQ ? nextQ.instruction : OUTRO_SPEECH,
    ]);
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, questionIndex]);

  const speakSyllable = (syllable: string) => {
    // Lowercase prevents TTS engines from spelling uppercase abbreviations like "AR" letter-by-letter
    soundEngine.speakWord(`${syllable.toLowerCase()}!`);
  };

  /** Celebratory rhythmic syllable light-up sequence: "KU… DA… KUDA!" */
  const runSyllableCelebration = (q: PuzzleQuestion) => {
    clearTimers();
    setShowConfetti(true);
    setFeedback({ text: q.correctPhrase, tone: 'good' });
    soundEngine.playCorrect();
    soundEngine.speakThenPlayAnimal(q.correctPhrase, q.animalId);

    const stepMs = 680;
    q.syllables.forEach((_syl, idx) => {
      schedule(() => {
        setLitSyllableIdx(idx);
      }, idx * stepMs);
    });

    const fullWordAt = q.syllables.length * stepMs + 200;
    schedule(() => {
      setLitSyllableIdx(-2); // Glow ALL syllables + full name together!
    }, fullWordAt);
  };

  const tryPlacePiece = (pieceIndex: number, targetSlotIndex: number) => {
    if (isSolved || placedPieces.includes(pieceIndex)) return;

    if (pieceIndex === targetSlotIndex) {
      const nextPlaced = [...placedPieces, pieceIndex];
      setPlacedMap((prev) => ({ ...prev, [currentQ.number]: nextPlaced }));
      setSelectedPiece(null);
      setShakeSlot(null);
      soundEngine.playTap();

      if (nextPlaced.length >= totalPieces) {
        setCompletedMap((prev) => ({ ...prev, [currentQ.number]: true }));
        runSyllableCelebration(currentQ);
      } else {
        const remaining = totalPieces - nextPlaced.length;
        const msg = `Betul! Kepingan ${pieceIndex + 1} sudah melekat! Tinggal ${remaining} lagi!`;
        setFeedback({ text: msg, tone: 'good' });
        soundEngine.speakWord(`Betul! Tinggal ${remaining} keping lagi!`);
      }
    } else {
      setShakeSlot(targetSlotIndex);
      setFeedback({ text: currentQ.wrongPhrase, tone: 'bad' });
      soundEngine.playWrong();
      soundEngine.speakWord(currentQ.wrongPhrase);
      schedule(() => setShakeSlot(null), 550);
    }
  };

  /** Check nearest slot rectangle with a generous magnetic snap margin for tiny fingers */
  const findNearestSlot = (clientX: number, clientY: number): number | null => {
    const snapPadding = 44;
    let bestSlot: number | null = null;
    let bestDist = Infinity;

    slotRefs.current.forEach((el, idx) => {
      if (!el || idx >= totalPieces || placedPieces.includes(idx)) return;
      const rect = el.getBoundingClientRect();
      const insideExpanded =
        clientX >= rect.left - snapPadding &&
        clientX <= rect.right + snapPadding &&
        clientY >= rect.top - snapPadding &&
        clientY <= rect.bottom + snapPadding;

      if (insideExpanded) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const d = Math.hypot(clientX - cx, clientY - cy);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = idx;
        }
      }
    });

    return bestSlot;
  };

  const handlePiecePointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    pieceIndex: number
  ) => {
    if (isSolved || placedPieces.includes(pieceIndex)) return;
    soundEngine.startAmbientMusic();
    soundEngine.playTap();

    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);

    setDragState({
      pieceIndex,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      width: Math.max(rect.width, 150),
      height: Math.max(rect.height, 96),
      hasMoved: false,
      hoverSlotIndex: null,
    });
  };

  const handlePiecePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const moved = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 10;
    const hoverSlotIndex = moved ? findNearestSlot(e.clientX, e.clientY) : null;

    // Auto-snap magnet! If the child drags the piece right onto its CORRECT matching box, snap immediately!
    if (moved && hoverSlotIndex === dragState.pieceIndex) {
      const targetPiece = dragState.pieceIndex;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setDragState(null);
      tryPlacePiece(targetPiece, targetPiece);
      return;
    }

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            hasMoved: prev.hasMoved || moved,
            hoverSlotIndex,
          }
        : null
    );
  };

  const handlePiecePointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const { pieceIndex, hasMoved, hoverSlotIndex } = dragState;
    setDragState(null);

    if (hasMoved) {
      if (hoverSlotIndex !== null) {
        tryPlacePiece(pieceIndex, hoverSlotIndex);
      }
    } else {
      // Friendly tap-to-select fallback for 4–5 year olds
      setSelectedPiece((prev) => (prev === pieceIndex ? null : pieceIndex));
    }
  };

  const goToQuestion = (targetIdx: number) => {
    soundEngine.playTap();
    clearTimers();
    setQuestionIndex(targetIdx);
  };

  const handlePrev = () => {
    if (questionIndex <= 0) return;
    goToQuestion(questionIndex - 1);
  };

  const handleNext = () => {
    soundEngine.playTap();
    clearTimers();

    if (allQuestionsDone) {
      setPhase('DONE');
      return;
    }

    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      const firstUnsolvedIdx = QUESTIONS.findIndex((q) => !completedMap[q.number]);
      if (firstUnsolvedIdx !== -1) {
        setQuestionIndex(firstUnsolvedIdx);
      } else {
        setPhase('DONE');
      }
    }
  };

  // ==============================================================
  // 1. FULL-SCREEN INTRO
  // ==============================================================
  if (phase === 'INTRO') {
    return (
      <div className="fixed inset-0 z-20 h-dvh w-screen overflow-hidden bg-[#14532D]">
        <motion.img
          src={ZOOKEEPER_WORRIED_IMAGE}
          alt="Penjaga zoo berwajah cemas dan gelisah di dalam taman zoo"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1.0 }}
          transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full object-cover object-center"
        />

        <ZooAmbientLayer />

        <div className="fixed left-4 top-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onBackToMap();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFDF5]/90 px-3.5 py-2 font-display text-xs font-bold text-[#1F2A1E] shadow-lg backdrop-blur-sm hover:bg-white sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#15803D]" />
            <span>Peta Zoo</span>
          </button>
          {onOpenBook && <ZooBookIconButton onClick={onOpenBook} />}
        </div>

        <div className="pointer-events-none fixed inset-x-0 top-3 z-20 flex justify-center px-16 text-center">
          <h1 className="title-3d text-xl text-[#FDE047] sm:text-3xl lg:text-4xl">
            PUZZLE HAIWAN!
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ left: '44%', top: '10.5%' }}
          className="fixed z-20 w-[min(275px,37vw)] max-sm:left-1/2! max-sm:top-auto! max-sm:bottom-24 max-sm:w-[88vw] max-sm:-translate-x-1/2"
        >
          <CloudSpeechBubble
            borderColor="#F59E0B"
            accentTint="#FEF3C7"
            tail="bottom-left"
            innerClassName="px-4 py-2.5 text-center"
          >
            <p className="font-display text-xs font-bold leading-snug text-[#1F2A1E] sm:text-[13px]">
              &ldquo;{personalizeZookeeperText(INTRO_SPEECH, soundEngine.getPlayerName())}&rdquo;
            </p>
            <div className="mt-1.5 flex justify-center">
              <button
                type="button"
                onClick={() => soundEngine.speakZookeeper(INTRO_SPEECH)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-white px-2.5 py-0.5 font-display text-[10px] font-bold text-[#B45309] shadow hover:bg-[#FEF3C7]"
              >
                <Volume2 className="h-3 w-3" />
                <span>Dengar</span>
              </button>
            </div>
          </CloudSpeechBubble>
        </motion.div>

        <div className="fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.startAmbientMusic();
              soundEngine.playTap();
              clearTimers();
              setQuestionIndex(0);
              setPlacedMap({});
              setCompletedMap({});
              setSelectedPiece(null);
              setDragState(null);
              setFeedback(null);
              setShowConfetti(false);
              setLitSyllableIdx(-1);
              setPhase('PLAY');
            }}
            className="btn-3d-yellow animate-glow-yellow inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3 text-lg sm:text-xl"
          >
            <Sparkles className="h-5 w-5 text-[#B45309]" />
            <span>JOM MAIN PUZZLE!</span>
            <ArrowRight className="h-5 w-5 text-[#451A03]" />
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // 3. ZOOKEEPER TRANSITION: LEVEL 2 -> LEVEL 3
  // ==============================================================
  if (phase === 'DONE') {
    return (
      <ZookeeperTransitionModal
        badgeText="LEVEL 2 SELESAI · 5 / 5 BINTANG"
        titleText="TAHNIAH! HEBAT SEKALI!"
        speechText={OUTRO_SPEECH}
        primaryButtonLabel="KE LEVEL 3!"
        backgroundImage={ZOOKEEPER_PARK_IMAGE}
        onPrimaryAction={() => {
          if (onAdvanceToLevel3) {
            onAdvanceToLevel3();
          } else {
            onCompleteLevel2();
          }
        }}
        onOpenMap={onCompleteLevel2}
      />
    );
  }

  // ==============================================================
  // 2. FULL-SCREEN SYLLABLE PICTURE PUZZLE STAGE (1/5 -> 5/5)
  // ==============================================================
  return (
    <div className="fixed inset-0 z-20 flex h-dvh w-screen flex-col overflow-hidden bg-[#0EA5E9] select-none">
      {/* Crisp sunny 3D Zoo Park courtyard wallpaper */}
      <img
        src={ZOO_PUZZLE_WALLPAPER}
        alt="Latar taman zoo 3D ceria dengan bendera warna-warni, kolam dan pokok tropika"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/32 via-black/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/28 via-transparent to-transparent"
      />

      <ZooAmbientLayer hasWater={true} />

      {showConfetti && <ConfettiAndStarsBurst count={44} />}

      {/* Floating Top Bar */}
      <div className="pointer-events-none relative z-30 flex items-center justify-between gap-2 px-3 pt-3 sm:px-4 sm:pt-4 sm:pr-44">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onBackToMap();
            }}
            className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFDF5]/92 px-3.5 py-2 font-display text-xs font-bold text-[#1F2A1E] shadow-lg backdrop-blur-sm hover:bg-white sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#15803D]" />
            <span>Peta Zoo</span>
          </button>
          {onOpenBook && <ZooBookIconButton onClick={onOpenBook} />}
        </div>

        <h1 className="title-3d hidden truncate text-center text-xl text-[#FDE047] md:block lg:text-3xl">
          PUZZLE HAIWAN!
        </h1>

        <div className="pointer-events-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-white/90 bg-[#FFFBEB]/92 p-1 font-display text-xs font-bold text-[#92400E] shadow-lg backdrop-blur-sm tabular-nums max-sm:mr-14 sm:gap-1.5 sm:px-2 sm:text-sm">
          <div className="flex items-center gap-1">
            {QUESTIONS.map((q, idx) => {
              const done = Boolean(completedMap[q.number]);
              const active = idx === questionIndex;
              return (
                <button
                  key={q.number}
                  type="button"
                  onClick={() => goToQuestion(idx)}
                  aria-label={`Pergi ke puzzle ${q.number}: ${q.name}`}
                  className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 font-display text-xs font-bold transition-transform hover:scale-110 ${
                    done
                      ? 'border-[#86EFAC] bg-[#15803D] text-white'
                      : active
                        ? 'border-[#F59E0B] bg-[#FDE047] text-[#451A03] shadow'
                        : 'border-[#FCD34D]/60 bg-white/90 text-[#92400E]'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : q.number}
                </button>
              );
            })}
          </div>
          <span className="hidden pr-1 sm:inline">
            {currentQ.number}/{QUESTIONS.length}
          </span>
        </div>
      </div>

      {/* Main Playfield: Giant Center Puzzle Board + Compact Vertical Pieces on the Right */}
      <div className="relative z-20 mx-auto flex min-h-0 w-full max-w-[1380px] flex-1 flex-col items-center justify-between gap-2 px-3 pb-3 pt-1.5 sm:px-5 sm:pb-4">
        {/* Instruction / Feedback Banner */}
        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key={`fb-${currentQ.number}-${feedback.text}`}
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              className={`flex w-full max-w-4xl items-center gap-2.5 rounded-3xl border-3 border-white px-4 py-1.5 text-center font-display text-xs font-bold leading-snug text-white shadow-xl sm:px-6 sm:py-2 sm:text-base ${
                feedback.tone === 'bad' ? 'bg-[#DC2626]/95' : 'bg-[#15803D]/95'
              }`}
            >
              {isSolved && <Star className="h-5 w-5 shrink-0 fill-[#FDE047] text-[#FDE047]" />}
              <span className="flex-1">{feedback.text}</span>
              <button
                type="button"
                onClick={() =>
                  isSolved
                    ? runSyllableCelebration(currentQ)
                    : soundEngine.speakWord(feedback.text)
                }
                aria-label="Ulang suara ayat ini"
                className="btn-3d-amber flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`inst-${currentQ.number}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex w-full max-w-4xl items-center gap-2.5 rounded-3xl border-3 border-[#FDE047] bg-[#FFFBEB]/95 px-4 py-1.5 text-center font-display text-xs font-bold leading-snug text-[#1F2A1E] shadow-xl sm:px-6 sm:py-2 sm:text-base"
            >
              <span className="shrink-0 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[11px] font-extrabold text-white sm:text-xs">
                {currentQ.number}/5
              </span>
              <span className="flex-1">{currentQ.instruction}</span>
              <button
                type="button"
                onClick={() => soundEngine.speakWord(currentQ.instruction)}
                aria-label="Bacakan arahan puzzle"
                className="btn-3d-amber flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Stage: Stacked on portrait phones, Horizontal on tablet/desktop */}
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-2 sm:flex-row sm:gap-5 lg:gap-7">
          {/* LEFT / CENTER: HUGE Main Puzzle Board + Syllable Strip */}
          <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col items-center justify-center gap-1.5 sm:gap-2">
            <div
              className={`relative w-full max-w-[min(370px,calc((100dvh-390px)*16/9))] overflow-hidden rounded-[1.5rem] border-4 p-1.5 shadow-[0_16px_38px_rgba(0,0,0,0.42)] transition-colors sm:max-w-[min(860px,calc((100dvh-235px)*16/9))] sm:rounded-[2rem] sm:border-[5px] sm:p-2 ${
                isSolved
                  ? 'border-[#86EFAC] bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                  : 'border-[#FEF08A] bg-gradient-to-b from-[#D97706] via-[#B45309] to-[#78350F]'
              }`}
            >
              {/* Classic Interlocking Jigsaw Puzzle Board (exact matching SVG tabs & lekuk!) */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#1F2A1E] sm:rounded-[1.35rem]">
                <svg
                  viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-label={`Papan puzzle haiwan ${currentQ.name}`}
                >
                  <defs>
                    <filter id={`ghost-blur-${currentQ.number}`}>
                      <feGaussianBlur stdDeviation="2.4" />
                    </filter>
                    {[0, 1, 2, 3].map((slotIdx) => (
                      <clipPath
                        key={`clip-board-${currentQ.number}-${slotIdx}`}
                        id={`puz-board-${currentQ.number}-${slotIdx}`}
                      >
                        <path d={buildJigsawPiecePath(slotIdx)} />
                      </clipPath>
                    ))}
                  </defs>

                  {/* 1. Blurred ghost background of full animal picture so kids match silhouettes */}
                  <image
                    href={currentQ.image}
                    x="0"
                    y="0"
                    width={BOARD_W}
                    height={BOARD_H}
                    preserveAspectRatio="xMidYMid slice"
                    opacity="0.34"
                    filter={`url(#ghost-blur-${currentQ.number})`}
                  />

                  {/* 2. Each 2x2 interlocking jigsaw slot: dashed lekuk outline when empty, crisp full piece when placed */}
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const d = buildJigsawPiecePath(slotIdx);
                    const isPlaced = placedPieces.includes(slotIdx);
                    const isHovered = dragState?.hoverSlotIndex === slotIdx;
                    const isShaking = shakeSlot === slotIdx;

                    return (
                      <g key={`svg-slot-${currentQ.number}-${slotIdx}`}>
                        {isPlaced ? (
                          <image
                            href={currentQ.image}
                            x="0"
                            y="0"
                            width={BOARD_W}
                            height={BOARD_H}
                            preserveAspectRatio="xMidYMid slice"
                            clipPath={`url(#puz-board-${currentQ.number}-${slotIdx})`}
                          />
                        ) : (
                          <path
                            d={d}
                            fill={
                              isHovered
                                ? 'rgba(253,224,71,0.34)'
                                : isShaking
                                  ? 'rgba(239,68,68,0.3)'
                                  : 'rgba(15,23,42,0.18)'
                            }
                            stroke={isHovered ? '#FDE047' : 'rgba(255,255,255,0.88)'}
                            strokeWidth={isHovered ? 7 : 4.5}
                            strokeDasharray={isHovered ? undefined : '14 9'}
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Crisp interlocking raised seam outline until fully solved */}
                        {isPlaced && !isSolved && (
                          <path
                            d={d}
                            fill="none"
                            stroke="#86EFAC"
                            strokeWidth="5"
                            strokeLinejoin="round"
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Subtle glowing white jigsaw seam line fade when puzzle is solved */}
                  {isSolved &&
                    [0, 1, 2, 3].map((slotIdx) => (
                      <path
                        key={`solved-seam-${currentQ.number}-${slotIdx}`}
                        d={buildJigsawPiecePath(slotIdx)}
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="2"
                      />
                    ))}
                </svg>

                {/* Interactive 2x2 (2 atas, 2 bawah) Hit Zones Aligned Over Each Quadrant */}
                <div className="relative z-10 grid h-full w-full grid-cols-2 grid-rows-2">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const isPlaced = placedPieces.includes(slotIdx);
                    const isShaking = shakeSlot === slotIdx;
                    const canTapTarget = selectedPiece !== null && !isPlaced;

                    return (
                      <motion.div
                        key={`${currentQ.number}-slot-${slotIdx}`}
                        ref={(el) => {
                          slotRefs.current[slotIdx] = el;
                        }}
                        onClick={() => {
                          if (selectedPiece !== null && !isPlaced) {
                            tryPlacePiece(selectedPiece, slotIdx);
                          } else if (isPlaced) {
                            soundEngine.playTap();
                          }
                        }}
                        animate={
                          isShaking
                            ? { x: [0, -8, 8, -5, 5, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.3 }}
                        className={`relative flex h-full w-full flex-col items-center justify-center ${
                          canTapTarget || isPlaced ? 'cursor-pointer' : ''
                        }`}
                      >
                        {!isPlaced && (
                          <div className="pointer-events-none flex flex-col items-center justify-center">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-[#FEF08A] bg-black/52 font-display text-lg font-extrabold text-[#FEF08A] shadow sm:h-11 sm:w-11 sm:text-xl">
                              {slotIdx + 1}
                            </span>
                            <span className="mt-1 rounded-full bg-black/55 px-2 py-0.5 font-display text-[9px] font-bold tracking-wider text-white sm:text-[11px]">
                              Letak di sini
                            </span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Syllable Reading Strip + 4-Piece Counter Directly Below the Giant Puzzle Board */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <span className="rounded-full border-2 border-[#FEF08A]/80 bg-black/50 px-3 py-1 font-display text-xs font-extrabold text-[#FEF08A] tabular-nums shadow sm:text-sm">
                Kepingan: {placedPieces.length}/{totalPieces}
              </span>

              {currentQ.syllables.map((syl, idx) => {
                const unlockThreshold =
                  currentQ.syllables.length === 2
                    ? (idx + 1) * 2
                    : idx === 0
                      ? 1
                      : idx === 1
                        ? 2
                        : 4;
                const isRevealed = isSolved || placedPieces.length >= unlockThreshold;
                const isLit = litSyllableIdx === idx || litSyllableIdx === -2;

                return (
                  <div
                    key={`${currentQ.number}-syl-bar-${syl}`}
                    className="flex items-center gap-2 sm:gap-3"
                  >
                    <motion.button
                      type="button"
                      onClick={() => speakSyllable(syl)}
                      animate={
                        isLit
                          ? { scale: [1, 1.18, 1.08], y: [0, -6, -2] }
                          : { scale: 1, y: 0 }
                      }
                      transition={{ duration: 0.35 }}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-3 px-4 py-1.5 font-display text-xl font-extrabold tracking-wide shadow-lg transition-colors sm:px-6 sm:py-2 sm:text-2xl ${
                        isLit
                          ? 'border-white bg-[#FDE047] text-[#78350F] shadow-[0_0_24px_#FDE047,0_6px_0_#B45309]'
                          : isRevealed
                            ? 'border-[#86EFAC] bg-[#15803D] text-white shadow-[0_5px_0_#0B3A1E]'
                            : 'border-dashed border-white/85 bg-black/48 text-white/90 backdrop-blur-sm'
                      }`}
                    >
                      <span>{isRevealed ? syl : '??'}</span>
                      {isRevealed && <Volume2 className="h-4 w-4 opacity-85" />}
                    </motion.button>
                    {idx < currentQ.syllables.length - 1 && (
                      <span className="font-display text-2xl font-extrabold text-[#FEF08A] drop-shadow-[0_2px_0_rgba(0,0,0,0.65)]">
                        +
                      </span>
                    )}
                  </div>
                );
              })}

              {isSolved && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: litSyllableIdx === -2 ? 1.1 : 1 }}
                  onClick={() => runSyllableCelebration(currentQ)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-3 border-white bg-gradient-to-b from-[#FDE047] to-[#F59E0B] px-4 py-1.5 font-display text-xl font-extrabold text-[#451A03] shadow-[0_5px_0_#92400E,0_0_24px_rgba(253,224,71,0.75)] sm:px-6 sm:py-2 sm:text-2xl"
                >
                  <span>= {currentQ.name}!</span>
                  <Volume2 className="h-5 w-5" />
                </motion.button>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (BOTTOM ON MOBILE): 2x2 Grid (2 atas, 2 bawah) of 4 Draggable Interlocking Jigsaw Pieces */}
          {!isSolved && (
            <div className="flex w-full max-w-[300px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-3xl border-2 border-white/35 bg-black/28 p-2 shadow-xl backdrop-blur-xs sm:w-[290px] sm:max-w-none sm:gap-2.5 sm:p-3.5 md:w-[330px] lg:w-[368px]">
              <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#FEF08A]/85 bg-black/55 px-3 py-1 text-center font-display text-[10px] font-bold leading-tight text-[#FEF08A] shadow backdrop-blur-sm sm:text-xs">
                <Hand className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {selectedPiece !== null
                    ? `Tekan kotak pada papan!`
                    : 'Seret 4 kepingan (2 atas, 2 bawah)'}
                </span>
              </div>

              <div className="grid w-full grid-cols-2 gap-2 sm:gap-3.5">
                {currentQ.trayOrder.map((pieceIdx) => {
                  const isPlaced = placedPieces.includes(pieceIdx);
                  const isBeingDragged = dragState?.pieceIndex === pieceIdx && dragState.hasMoved;
                  const isSelected = selectedPiece === pieceIdx;

                  if (isPlaced) {
                    return (
                      <div
                        key={`${currentQ.number}-tray-${pieceIdx}`}
                        aria-hidden="true"
                        className="flex h-[58px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#86EFAC]/65 bg-[#15803D]/30 sm:h-[104px] lg:h-[118px]"
                      >
                        <CheckCircle2 className="h-5 w-5 text-[#86EFAC] sm:h-8 sm:w-8" />
                        <span className="mt-0.5 font-display text-[10px] font-bold text-[#DCFCE7] sm:text-xs">
                          Siap!
                        </span>
                      </div>
                    );
                  }

                  return (
                    <motion.button
                      key={`${currentQ.number}-tray-${pieceIdx}`}
                      type="button"
                      onPointerDown={(e) => handlePiecePointerDown(e, pieceIdx)}
                      onPointerMove={handlePiecePointerMove}
                      onPointerUp={handlePiecePointerUp}
                      onPointerCancel={handlePiecePointerUp}
                      whileHover={{ scale: 1.07, y: -3 }}
                      style={{ touchAction: 'none' }}
                      aria-label={`Kepingan puzzle ${currentQ.name} bahagian ${pieceIdx + 1}`}
                      className={`group flex w-full cursor-grab flex-col items-center justify-center rounded-xl bg-transparent p-0.5 transition-opacity active:cursor-grabbing sm:p-1 ${
                        isBeingDragged ? 'opacity-20' : ''
                      }`}
                    >
                      <div className="h-[58px] w-full sm:h-[104px] lg:h-[118px]">
                        <JigsawPieceSvg
                          clipId={`puz-tray-${currentQ.number}-${pieceIdx}`}
                          src={currentQ.image}
                          alt={`Kepingan puzzle ${currentQ.name}`}
                          pieceIndex={pieceIdx}
                          strokeColor={isSelected ? '#FFFFFF' : '#FDE047'}
                          strokeWidth={isSelected ? 10 : 7}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Always-Visible Navigation Row */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {questionIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-white/90 bg-white/92 px-4 py-1.5 font-display text-xs font-bold text-[#1F2A1E] shadow-lg hover:bg-white sm:px-5 sm:py-2 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 text-[#15803D]" />
              <span>Sebelum</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-6 py-1.5 font-display text-sm font-bold transition-transform hover:scale-105 sm:px-8 sm:py-2 sm:text-base ${
              isSolved || allQuestionsDone
                ? 'btn-3d-yellow animate-glow-yellow'
                : 'border-2 border-white/85 bg-[#F59E0B]/92 text-white shadow-[0_4px_0_#92400E] hover:bg-[#F59E0B]'
            }`}
          >
            <Sparkles
              className={`h-4 w-4 ${isSolved || allQuestionsDone ? 'text-[#B45309]' : 'text-[#FEF08A]'}`}
            />
            <span>
              {allQuestionsDone
                ? 'SELESAI LEVEL 2!'
                : questionIndex < QUESTIONS.length - 1
                  ? isSolved
                    ? `PUZZLE SETERUSNYA (${questionIndex + 2}/${QUESTIONS.length})`
                    : `LANGKAU KE PUZZLE ${questionIndex + 2}/${QUESTIONS.length}`
                  : !isSolved
                    ? 'SIAPKAN PUZZLE 5/5'
                    : 'SEMAK PUZZLE BELUM SIAP'}
            </span>
            <ArrowRight
              className={`h-4 w-4 ${isSolved || allQuestionsDone ? 'text-[#451A03]' : 'text-white'}`}
            />
          </button>
        </div>
      </div>

      {/* Floating Interlocking 2x2 Jigsaw Drag Ghost following child's finger / mouse */}
      {dragState && dragState.hasMoved && (
        <div
          style={{
            left: dragState.x - dragState.width / 2,
            top: dragState.y - dragState.height / 2,
            width: dragState.width,
          }}
          className="pointer-events-none fixed z-50 flex scale-115 flex-col items-center bg-transparent"
        >
          <div className="h-[96px] w-full sm:h-[124px] lg:h-[144px]">
            <JigsawPieceSvg
              clipId={`puz-drag-${currentQ.number}-${dragState.pieceIndex}`}
              src={currentQ.image}
              alt=""
              pieceIndex={dragState.pieceIndex}
              strokeColor="#FFFFFF"
              strokeWidth={9}
            />
          </div>
        </div>
      )}
    </div>
  );
}
