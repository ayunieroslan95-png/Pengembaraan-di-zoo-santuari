import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  KeyRound,
  RotateCcw,
  Map as MapIcon,
  Volume2,
  Sparkles,
  FastForward,
} from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ConfettiAndStarsBurst, ZooAmbientLayer } from './ZooAmbientLayer';

type FinaleStage = 'KEY_FOUND' | 'UNLOCK_GATE' | 'GOODBYE';

const ZOOKEEPER_KEY_FOUND_IMAGE = '/src/assets/images/zoo_3d_zookeeper_key_found_1797666493800.jpg';
const ZOOKEEPER_WAVE_BYE_IMAGE = '/src/assets/images/zoo_3d_zookeeper_wave_bye_clean_1797666514702.jpg';

const KEY_FOUND_SPEECH = 'Yeay! Tahniah! Kita berjaya menemui kunci zoo!';
const GOODBYE_SPEECH = 'Terima kasih kerana membantu kami! Sampai jumpa lagi!';

interface ZooFinaleSequenceProps {
  onRestart: () => void;
  onOpenMap: () => void;
}

export function ZooFinaleSequence({ onRestart, onOpenMap }: ZooFinaleSequenceProps) {
  const [stage, setStage] = useState<FinaleStage>('KEY_FOUND');
  const [gateStep, setGateStep] = useState<'INSERT' | 'TURN' | 'OPEN'>('INSERT');
  const displayKeyFoundSpeech = personalizeZookeeperText(
    KEY_FOUND_SPEECH,
    soundEngine.getPlayerName()
  );
  const displayGoodbyeSpeech = personalizeZookeeperText(
    GOODBYE_SPEECH,
    soundEngine.getPlayerName()
  );

  useEffect(() => {
    if (stage === 'KEY_FOUND') {
      soundEngine.playFanfare();
      const t = window.setTimeout(() => {
        soundEngine.speakZookeeper(KEY_FOUND_SPEECH);
      }, 180);
      soundEngine.prefetch([
        'Jom kita buka pintu pagar zoo dengan kunci emas ni!',
        'Hore! Pintu pagar zoo dah terbuka luas!',
        GOODBYE_SPEECH,
      ]);
      return () => window.clearTimeout(t);
    }

    if (stage === 'UNLOCK_GATE') {
      let cancelled = false;
      let opened = false;
      let goodbyeScheduled = false;

      setGateStep('INSERT');

      const goGoodbye = () => {
        if (cancelled || goodbyeScheduled) return;
        goodbyeScheduled = true;
        setStage('GOODBYE');
      };

      const openGatesAndCheer = () => {
        if (cancelled || opened) return;
        opened = true;
        setGateStep('OPEN');
        soundEngine.playGateOpen();
        soundEngine.playCorrect();
        soundEngine.speakZookeeper('Hore! Pintu pagar zoo dah terbuka luas!', () => {
          if (!cancelled) {
            window.setTimeout(goGoodbye, 750);
          }
        });
      };

      const tTurn = window.setTimeout(() => {
        if (!cancelled && !opened) {
          setGateStep('TURN');
          soundEngine.playTap();
        }
      }, 1100);

      soundEngine.speakZookeeper('Jom kita buka pintu pagar zoo dengan kunci emas ni!', () => {
        if (!cancelled) {
          window.setTimeout(openGatesAndCheer, 250);
        }
      });

      // Safety timers ensure the gate animation always progresses even if audio is muted or slow
      const tSafetyOpen = window.setTimeout(openGatesAndCheer, 5200);
      const tSafetyBye = window.setTimeout(goGoodbye, 10500);

      return () => {
        cancelled = true;
        window.clearTimeout(tTurn);
        window.clearTimeout(tSafetyOpen);
        window.clearTimeout(tSafetyBye);
      };
    }

    if (stage === 'GOODBYE') {
      soundEngine.playFanfare();
      const t = window.setTimeout(() => {
        soundEngine.speakZookeeper(GOODBYE_SPEECH);
      }, 180);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [stage]);

  // ==============================================================
  // STAGE 1: ZOOKEEPER HOLDING GOLDEN KEY — COMPACT BOTTOM DIALOG!
  // ==============================================================
  if (stage === 'KEY_FOUND') {
    return (
      <div className="fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#14532D] select-none">
        <motion.img
          src={ZOOKEEPER_KEY_FOUND_IMAGE}
          alt="Penjaga zoo 3D yang gembira memegang kunci emas zoo"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.04 }}
          animate={{ scale: 1.0 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        />

        {/* Subtle edge-only scrims so zookeeper face & sparkling golden key shine clearly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/38 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/58 via-black/20 to-transparent"
        />

        <ZooAmbientLayer />
        <ConfettiAndStarsBurst count={36} repeat />

        {/* Slim top badge */}
        <div className="pointer-events-none fixed inset-x-0 top-3 z-20 flex justify-center px-16 text-center sm:top-4">
          <h1 className="title-3d text-xl text-[#FDE047] sm:text-3xl">
            KUNCI ZOO DITEMUI!
          </h1>
        </div>

        {/* Ultra-compact bottom bar — ZERO blocking of face or golden key! */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-3 z-20 mx-auto w-[min(860px,95vw)] px-1 sm:bottom-4"
        >
          <div className="flex flex-col items-center gap-2 rounded-2xl border-3 border-[#FDE047] bg-[#FFFDF5]/92 px-4 py-2.5 shadow-2xl backdrop-blur-md sm:flex-row sm:gap-3.5 sm:rounded-full sm:px-5 sm:py-2.5">
            <button
              type="button"
              onClick={() => soundEngine.speakZookeeper(KEY_FOUND_SPEECH)}
              aria-label="Dengar dialog"
              className="btn-3d-amber hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full sm:flex"
            >
              <Volume2 className="h-5 w-5" />
            </button>

            <p className="flex-1 text-center font-display text-sm font-extrabold text-[#1F2A1E] sm:text-left sm:text-base">
              &ldquo;{displayKeyFoundSpeech}&rdquo;
            </p>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => soundEngine.speakZookeeper(KEY_FOUND_SPEECH)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-1.5 font-display text-xs font-bold text-[#92400E] sm:hidden"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Dengar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setStage('UNLOCK_GATE');
                }}
                className="btn-3d-yellow animate-glow-yellow inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2 font-display text-xs font-extrabold sm:px-6 sm:text-sm"
              >
                <KeyRound className="h-4 w-4 text-[#B45309]" />
                <span>BUKA PINTU PAGAR!</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==============================================================
  // STAGE 2: ANIMATED KEY UNLOCKING & WIDE-OPENING DOUBLE ZOO GATE
  // ==============================================================
  if (stage === 'UNLOCK_GATE') {
    const isOpen = gateStep === 'OPEN';
    const isTurn = gateStep === 'TURN' || isOpen;

    return (
      <div className="fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#0B3A1E] select-none">
        {/* Bright sunlit zoo exit & waving zookeeper revealed as BOTH gates swing wide open */}
        <motion.img
          src={ZOOKEEPER_WAVE_BYE_IMAGE}
          alt="Pintu pagar zoo terbuka luas menampakkan penjaga zoo melambai tangan"
          referrerPolicy="no-referrer"
          animate={{ scale: isOpen ? 1.0 : 1.08 }}
          transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
        />

        {/* Golden sparkle unlock ring right when key turns */}
        <AnimatePresence>
          {isTurn && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.4, 2.3, 2.8] }}
              transition={{ duration: 1.25, ease: 'easeOut' }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#FEF08A] via-[#F59E0B]/55 to-transparent"
            />
          )}
        </AnimatePresence>

        {/* Ornate Double Iron & Timber Zoo Gate Doors swinging wide open off-screen */}
        <div className="pointer-events-none absolute inset-0 z-20 flex overflow-hidden [perspective:1400px]">
          {/* LEFT GATE */}
          <motion.div
            initial={{ x: '0%', rotateY: 0 }}
            animate={isOpen ? { x: '-102%', rotateY: -42 } : { x: '0%', rotateY: 0 }}
            transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="relative flex h-full w-1/2 items-center justify-end border-r-8 border-[#F59E0B] bg-gradient-to-br from-[#166534] via-[#14532D] to-[#0B3A1E] shadow-[inset_-12px_0_32px_rgba(0,0,0,0.45)]"
          >
            <div className="grid h-full w-full grid-cols-4 gap-3 p-4 sm:gap-6 sm:p-8">
              {[0, 1, 2, 3].map((bar) => (
                <div
                  key={`lbar-${bar}`}
                  className="flex flex-col items-center justify-between rounded-full border-2 border-[#FDE047]/65 bg-gradient-to-b from-[#064E3B] via-[#0B3A1E] to-[#052E16] py-6 shadow-inner"
                >
                  <span className="h-3 w-3 rounded-full bg-[#FDE047] shadow" />
                  <span className="h-16 w-1 rounded-full bg-[#FDE047]/35" />
                  <span className="h-3 w-3 rounded-full bg-[#FDE047] shadow" />
                </div>
              ))}
            </div>
            <div className="absolute right-0 top-1/2 h-36 w-16 -translate-y-1/2 rounded-l-full border-y-6 border-l-6 border-[#FDE047] bg-gradient-to-l from-[#D97706] to-[#92400E] shadow-2xl sm:h-44 sm:w-20" />
          </motion.div>

          {/* RIGHT GATE */}
          <motion.div
            initial={{ x: '0%', rotateY: 0 }}
            animate={isOpen ? { x: '102%', rotateY: 42 } : { x: '0%', rotateY: 0 }}
            transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '100% 50%' }}
            className="relative flex h-full w-1/2 items-center justify-start border-l-8 border-[#F59E0B] bg-gradient-to-bl from-[#166534] via-[#14532D] to-[#0B3A1E] shadow-[inset_12px_0_32px_rgba(0,0,0,0.45)]"
          >
            <div className="grid h-full w-full grid-cols-4 gap-3 p-4 sm:gap-6 sm:p-8">
              {[0, 1, 2, 3].map((bar) => (
                <div
                  key={`rbar-${bar}`}
                  className="flex flex-col items-center justify-between rounded-full border-2 border-[#FDE047]/65 bg-gradient-to-b from-[#064E3B] via-[#0B3A1E] to-[#052E16] py-6 shadow-inner"
                >
                  <span className="h-3 w-3 rounded-full bg-[#FDE047] shadow" />
                  <span className="h-16 w-1 rounded-full bg-[#FDE047]/35" />
                  <span className="h-3 w-3 rounded-full bg-[#FDE047] shadow" />
                </div>
              ))}
            </div>
            <div className="absolute left-0 top-1/2 h-36 w-16 -translate-y-1/2 rounded-r-full border-y-6 border-r-6 border-[#FDE047] bg-gradient-to-r from-[#D97706] to-[#92400E] shadow-2xl sm:h-44 sm:w-20" />
          </motion.div>
        </div>

        {/* Center Keyhole & Gliding Turning Golden Key */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              <div className="relative flex h-34 w-34 items-center justify-center rounded-full border-6 border-[#FEF08A] bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#78350F] shadow-[0_0_50px_rgba(253,224,71,0.55)] sm:h-42 sm:w-42">
                <svg viewBox="0 0 80 100" className="h-18 w-14 drop-shadow-lg sm:h-22 sm:w-18">
                  <circle cx="40" cy="36" r="18" fill="#1F1206" stroke="#FEF08A" strokeWidth="3" />
                  <path
                    d="M31 48 L49 48 L56 88 L24 88 Z"
                    fill="#1F1206"
                    stroke="#FEF08A"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>

                <motion.div
                  initial={{ x: -240, y: 120, rotate: -35, scale: 1.15, opacity: 0 }}
                  animate={
                    gateStep === 'INSERT'
                      ? { x: 0, y: 0, rotate: 0, scale: 1.0, opacity: 1 }
                      : { x: 0, y: 0, rotate: 90, scale: 0.92, opacity: 1 }
                  }
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 120 56"
                    className="h-14 w-28 drop-shadow-[0_0_18px_#FEF08A] sm:h-16 sm:w-32"
                  >
                    <defs>
                      <linearGradient id="goldKeyGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FEF9C3" />
                        <stop offset="50%" stopColor="#FACC15" />
                        <stop offset="100%" stopColor="#B45309" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="26"
                      cy="28"
                      r="20"
                      fill="url(#goldKeyGrad)"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <circle cx="26" cy="28" r="8" fill="#78350F" />
                    <rect
                      x="44"
                      y="22"
                      width="66"
                      height="12"
                      rx="5"
                      fill="url(#goldKeyGrad)"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <rect x="86" y="34" width="8" height="14" rx="2" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="98" y="34" width="8" height="10" rx="2" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isOpen && <ConfettiAndStarsBurst count={36} />}

        {/* Slim bottom status pill + skip */}
        <div className="fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2 px-4">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FDE047] bg-[#1F2A1E]/86 px-5 py-1.5 font-display text-sm font-extrabold text-[#FEF08A] shadow-xl sm:text-base">
            <Sparkles className="h-4 w-4 text-[#FDE047]" />
            <span>
              {gateStep === 'INSERT'
                ? 'Memasukkan kunci emas ke pintu pagar...'
                : gateStep === 'TURN'
                  ? 'Kunci dipusingkan... Klik!'
                  : 'Pintu pagar dibuka luas...'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setStage('GOODBYE')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/60 bg-black/45 px-3.5 py-1 font-display text-[11px] font-bold text-white/90 hover:bg-black/65"
          >
            <FastForward className="h-3 w-3" />
            <span>Langkau</span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // STAGE 3: WAVING GOODBYE — ULTRA-COMPACT BOTTOM DIALOG!
  // ==============================================================
  return (
    <div className="fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#14532D] select-none">
      <motion.img
        src={ZOOKEEPER_WAVE_BYE_IMAGE}
        alt="Penjaga zoo 3D melambai tangan gembira di pintu pagar zoo yang terbuka luas"
        referrerPolicy="no-referrer"
        initial={{ scale: 1.04 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/34 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/58 via-black/20 to-transparent"
      />

      <ZooAmbientLayer />
      <ConfettiAndStarsBurst count={36} repeat />

      {/* Slim top header */}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-20 flex justify-center px-16 text-center sm:top-4">
        <h1 className="title-3d text-xl text-[#FDE047] sm:text-3xl">
          PINTU PAGAR ZOO DIBUKA!
        </h1>
      </div>

      {/* Slim compact bottom dialog bar — smiling face, waving hand & open gate 100% visible! */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 bottom-3 z-20 mx-auto w-[min(920px,95vw)] px-1 sm:bottom-4"
      >
        <div className="flex flex-col items-center gap-2 rounded-2xl border-3 border-[#FDE047] bg-[#FFFDF5]/92 px-4 py-2.5 shadow-2xl backdrop-blur-md sm:flex-row sm:gap-3 sm:rounded-full sm:px-5 sm:py-2.5">
          <button
            type="button"
            onClick={() => soundEngine.speakZookeeper(GOODBYE_SPEECH)}
            aria-label="Dengar ucapan penjaga zoo"
            className="btn-3d-amber hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full sm:flex"
          >
            <Volume2 className="h-5 w-5" />
          </button>

          <p className="flex-1 text-center font-display text-sm font-extrabold text-[#1F2A1E] sm:text-left sm:text-base">
            &ldquo;{displayGoodbyeSpeech}&rdquo;
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setStage('KEY_FOUND');
              }}
              title="Ulang animasi pintu pagar"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FEF3C7] px-3 py-1.5 font-display text-xs font-extrabold text-[#92400E] hover:bg-[#FDE68A]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Ulang Pintu</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenMap();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-3 py-1.5 font-display text-xs font-extrabold text-[#1F2A1E] hover:bg-[#F1F5F9]"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#15803D]" />
              <span className="hidden sm:inline">Peta</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onRestart();
              }}
              className="btn-3d-green inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 font-display text-xs font-extrabold sm:px-5 sm:py-2 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>MAIN SEMULA</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
