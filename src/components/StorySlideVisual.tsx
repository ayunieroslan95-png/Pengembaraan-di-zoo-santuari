import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, ArrowRight, ArrowLeft, Compass } from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ZooAmbientLayer } from './ZooAmbientLayer';
import { CloudSpeechBubble } from './CloudSpeechBubble';

interface StorySlideVisualProps {
  dialogueStep: number;
  dialogues: string[];
  playerName?: string;
  onPrevDialogue: () => void;
  onNextDialogue: () => void;
  onOpenMenu: () => void;
  onOpenMap: () => void;
}

const SLIDE2_IMAGE = '/src/assets/images/zoo_3d_zookeeper_worried_1797665380410.jpg';

const PARK_ANIMALS = [
  {
    id: 'kakaktua',
    name: 'Burung Kakak Tua',
    speech: 'Hai, kami burung kakak tua! Kami suka bernyanyi di atas dahan pokok.',
    x: 13,
    y: 20,
    accent: '#DC2626',
  },
  {
    id: 'panda',
    name: 'Panda',
    speech: 'Hai, saya ialah panda. Saya sedang makan buluh segar di dalam zoo ini.',
    x: 20,
    y: 51,
    accent: '#15803D',
  },
  {
    id: 'merak',
    name: 'Burung Merak',
    speech: 'Hai, saya burung merak! Cantik tak bulu ekor saya yang sedang kembang ini?',
    x: 21,
    y: 74,
    accent: '#0D9488',
  },
  {
    id: 'zirafah',
    name: 'Zirafah',
    speech: 'Hai, saya ialah zirafah. Leher saya panjang untuk makan daun di pokok tinggi!',
    x: 35,
    y: 31,
    accent: '#B45309',
  },
  {
    id: 'flamingo',
    name: 'Flamingo',
    speech: 'Hai, kami flamingo merah jambu! Kami sedang berjalan di air cetek.',
    x: 84,
    y: 52,
    accent: '#DB2777',
  },
  {
    id: 'itik',
    name: 'Itik',
    speech: 'Hai, kami ialah itik. Kami sedang berenang di dalam kolam yang bersih.',
    x: 82,
    y: 76,
    accent: '#0284C7',
  },
];

// True species-specific calm natural movement patches inside the 3D zoo park
const PARK_MOTION_LAYERS = [
  {
    id: 'm-macaws',
    clip: 'radial-gradient(ellipse 9% 16% at 13% 20%, #000 50%, transparent 100%)',
    origin: '13% 14%',
    animate: { rotate: [0, 2.2, -1.6, 0], y: [0, -2, 1, 0] },
    duration: 3.6,
  },
  {
    id: 'm-panda',
    clip: 'radial-gradient(ellipse 9% 14% at 20% 51%, #000 52%, transparent 100%)',
    origin: '20% 62%',
    animate: { rotate: [0, 1.8, -1.4, 0], y: [0, -2.5, 0.5, 0] },
    duration: 4.1,
  },
  {
    id: 'm-peacock',
    clip: 'radial-gradient(ellipse 11% 18% at 21% 73%, #000 50%, transparent 100%)',
    origin: '21% 84%',
    animate: { scale: [1, 1.028, 1], rotate: [0, 1.2, -1.2, 0] },
    duration: 4.8,
  },
  {
    id: 'm-giraffe',
    clip: 'radial-gradient(ellipse 9% 19% at 35% 32%, #000 50%, transparent 100%)',
    origin: '35% 47%',
    animate: { rotate: [0, 1.6, -1.2, 0], y: [0, -2, 0] },
    duration: 5.8,
  },
  {
    id: 'm-flamingos',
    clip: 'radial-gradient(ellipse 13% 13% at 84% 52%, #000 50%, transparent 100%)',
    origin: '84% 59%',
    animate: { y: [0, -2.2, 0.6, 0], x: [0, 3, 0, -2, 0] },
    duration: 4.5,
  },
  {
    id: 'm-ducks',
    clip: 'radial-gradient(ellipse 13% 9% at 82% 76%, #000 52%, transparent 100%)',
    origin: '82% 78%',
    animate: { x: [0, -6, 0, 5, 0], y: [0, -1.5, 1, 0] },
    duration: 5.2,
  },
];

export function StorySlideVisual({
  dialogueStep,
  dialogues,
  playerName = '',
  onPrevDialogue,
  onNextDialogue,
  onOpenMenu,
}: StorySlideVisualProps) {
  const activePlayerName = playerName || soundEngine.getPlayerName();
  const displayDialogue = personalizeZookeeperText(
    dialogues[dialogueStep] || dialogues[0],
    activePlayerName
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3000);
  };

  const handleTapAnimal = (id: string, name: string, speech: string) => {
    soundEngine.startAmbientMusic();
    showToast(`${name}! Dengar bunyinya!`);
    soundEngine.speakThenPlayAnimal(speech, id);
  };

  const handleTapZookeeper = () => {
    soundEngine.startAmbientMusic();
    soundEngine.playTap();
    const line = dialogues[dialogueStep] || dialogues[0];
    soundEngine.speakZookeeper(line);
  };

  const isLastDialogue = dialogueStep === dialogues.length - 1;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#14532D]">
      {/* Lush Unobstructed Grand Inside-Zoo Park Scene (6 species + handsome zookeeper!) */}
      <motion.div
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        <motion.div
          animate={{ scale: [1, 1.022, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="relative h-full w-full"
        >
          <img
            src={SLIDE2_IMAGE}
            alt="Suasana meriah di dalam zoo hijau bersama penjaga zoo lelaki kacak, burung kakak tua, panda makan buluh, burung merak, zirafah, flamingo dan itik berenang"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />

          {/* Natural species-appropriate live movement patches */}
          {PARK_MOTION_LAYERS.map((layer) => (
            <motion.img
              key={layer.id}
              src={SLIDE2_IMAGE}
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
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
          ))}

          {/* Gentle pond water ripples beneath ducks & flamingos */}
          {[
            { left: '84%', top: '57%', delay: 0 },
            { left: '79%', top: '78%', delay: 1.1 },
            { left: '86%', top: '77%', delay: 0.6 },
          ].map((r, i) => (
            <motion.span
              key={`pond-ripple-${i}`}
              aria-hidden="true"
              style={{ left: r.left, top: r.top }}
              animate={{ scale: [0.5, 2.0], opacity: [0.55, 0] }}
              transition={{ duration: 2.8, delay: r.delay, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute h-6 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80"
            />
          ))}

          {/* Subtle golden sunrise warmth */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.14, 0.28, 0.14] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 12% 10%, rgba(254,240,138,0.45) 0%, transparent 50%)',
            }}
          />

          {/* Clickable handsome 3D Zookeeper hotspot */}
          <button
            type="button"
            onClick={handleTapZookeeper}
            aria-label="Klik Penjaga Zoo untuk dengar dialog"
            style={{ left: '41%', top: '58%' }}
            className="absolute z-10 h-64 w-36 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white sm:h-80 sm:w-44"
          />

          {/* Discreet Interactive Audio Dots on all 6 animals */}
          {PARK_ANIMALS.map((a, idx) => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleTapAnimal(a.id, a.name, a.speech)}
              aria-label={`Klik ${a.name} untuk dengar bunyinya`}
              style={{ left: `${a.x}%`, top: `${a.y}%` }}
              className="group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
            >
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.82, 1.32], opacity: [0.7, 0] }}
                transition={{ duration: 2.3, delay: idx * 0.35, repeat: Infinity, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-white"
              />
              <span
                style={{
                  backgroundColor: 'rgba(255,255,255,0.92)',
                  borderColor: a.accent,
                  boxShadow: `0 3px 0 ${a.accent}`,
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform group-hover:scale-115"
              >
                <Volume2 className="h-3.5 w-3.5" style={{ color: a.accent }} />
              </span>
              <span
                style={{ backgroundColor: a.accent }}
                className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white px-2 py-0.5 font-display text-[10px] font-bold text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
              >
                {a.name}
              </span>
            </button>
          ))}
        </motion.div>
      </motion.div>

      <ZooAmbientLayer />

      {/* Clean Compact Title floating in top sky */}
      <div className="pointer-events-none fixed inset-x-0 top-2.5 z-20 flex justify-center px-4">
        <h1 className="title-3d-warm text-xl text-[#FDE047] sm:text-3xl lg:text-4xl">
          ALAMAK! KUNCI ZOO HILANG!
        </h1>
      </div>

      {/* Fluffy Cloud-Shaped Speech Bubble ("Bentuk Awan") in open sky beside zookeeper */}
      <motion.div
        initial={{ opacity: 0, scale: 0.78 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ left: '44%', top: '10.5%' }}
        className="fixed z-20 w-[min(235px,32vw)] max-sm:left-1/2! max-sm:top-auto! max-sm:bottom-24 max-sm:w-[82vw] max-sm:-translate-x-1/2"
      >
        <CloudSpeechBubble
          borderColor="#F59E0B"
          accentTint="#FEF3C7"
          tail="bottom-left"
          innerClassName="px-4 py-2 text-center"
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={dialogueStep}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.18 }}
              className="font-display text-[11px] font-bold leading-snug text-[#1F2A1E] sm:text-xs"
            >
              &ldquo;{displayDialogue}&rdquo;
            </motion.p>
          </AnimatePresence>

          {/* Compact floating icon pills tucked at bottom rim */}
          <div className="mt-1.5 flex items-center justify-center gap-1">
            {dialogueStep > 0 && (
              <button
                type="button"
                onClick={onPrevDialogue}
                aria-label="Sebelum"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-[#F59E0B] bg-white text-[#B45309] shadow hover:bg-[#FEF3C7]"
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => soundEngine.speakZookeeper(dialogues[dialogueStep])}
              aria-label="Dengar"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-[#F59E0B] bg-white text-[#B45309] shadow hover:bg-[#FEF3C7]"
            >
              <Volume2 className="h-3 w-3" />
            </button>
            <span className="rounded-full border border-[#FCD34D] bg-[#FFFBEB] px-1.5 font-display text-[10px] font-bold text-[#92400E] tabular-nums shadow-sm">
              {dialogueStep + 1}/{dialogues.length}
            </span>
            {!isLastDialogue && (
              <button
                type="button"
                onClick={onNextDialogue}
                aria-label="Seterusnya"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#F59E0B] text-white shadow hover:bg-[#D97706]"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </CloudSpeechBubble>
      </motion.div>

      {/* Transient animal toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="pointer-events-none fixed left-1/2 top-14 z-30 -translate-x-1/2"
          >
            <div className="rounded-full border-2 border-[#FDE047] bg-[#14532D] px-4 py-1 font-display text-xs font-bold text-white shadow-lg">
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Glowing Yellow CTA to Slide 3 Menu Utama */}
      <div className="fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 sm:bottom-5">
        <button
          type="button"
          onClick={onOpenMenu}
          className="btn-3d-yellow animate-glow-yellow inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-base sm:px-8 sm:py-3 sm:text-lg"
        >
          <Compass className="h-5 w-5 text-[#B45309]" />
          <span>MENU PENGEMBARAAN!</span>
          <ArrowRight className="h-5 w-5 text-[#451A03]" />
        </button>
      </div>
    </div>
  );
}
