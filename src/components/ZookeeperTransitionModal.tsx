import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Map as MapIcon, Sparkles, Volume2 } from 'lucide-react';
import { soundEngine, personalizeZookeeperText } from '../utils/soundEngine';
import { ConfettiAndStarsBurst, ZooAmbientLayer } from './ZooAmbientLayer';

const DEFAULT_HAPPY_ZOOKEEPER = '/src/assets/images/zoo_3d_zookeeper_happy_l1_1797667322133.jpg';

interface ZookeeperTransitionModalProps {
  badgeText: string;
  titleText: string;
  speechText: string;
  primaryButtonLabel: string;
  backgroundImage?: string;
  onPrimaryAction: () => void;
  onOpenMap: () => void;
  previewAnimals?: { name: string; image: string; thumbPosition: string }[];
}

export function ZookeeperTransitionModal({
  badgeText,
  titleText,
  speechText,
  primaryButtonLabel,
  backgroundImage = DEFAULT_HAPPY_ZOOKEEPER,
  onPrimaryAction,
  onOpenMap,
}: ZookeeperTransitionModalProps) {
  const displaySpeech = personalizeZookeeperText(speechText, soundEngine.getPlayerName());

  useEffect(() => {
    soundEngine.playFanfare();
    const timer = window.setTimeout(() => {
      soundEngine.speakZookeeper(speechText);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [speechText]);

  return (
    <div className="fixed inset-0 z-30 h-dvh w-screen overflow-hidden bg-[#14532D] select-none">
      {/* Full-bleed joyful 3D zookeeper completely unobstructed */}
      <motion.img
        src={backgroundImage}
        alt="Penjaga zoo 3D yang gembira mengucapkan tahniah"
        referrerPolicy="no-referrer"
        initial={{ scale: 1.04 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
      />

      {/* Very gentle edge-only scrims so his face & upper body shine bright and clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/42 via-black/14 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/58 via-black/22 to-transparent"
      />

      <ZooAmbientLayer />
      <ConfettiAndStarsBurst count={36} repeat />

      {/* Slim top ribbon badge + title */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-x-0 top-3 z-20 flex flex-col items-center px-16 text-center sm:top-4"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#FDE047] bg-[#15803D]/90 px-3 py-0.5 font-display text-[11px] font-extrabold text-[#FEF08A] shadow sm:text-xs">
          {badgeText}
        </span>
        <h1 className="title-3d mt-1 text-xl text-[#FDE047] sm:text-3xl">
          {titleText}
        </h1>
      </motion.div>

      {/* Compact low bottom dialog bar — never blocks zookeeper's smiling face! */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 bottom-3 z-20 mx-auto w-[min(920px,95vw)] px-1 sm:bottom-4"
      >
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border-3 border-[#FDE047] bg-[#FFFDF5]/92 px-4 py-2.5 shadow-2xl backdrop-blur-md sm:flex-row sm:gap-3.5 sm:rounded-full sm:px-5 sm:py-2.5">
          {/* Compact audio replay icon button */}
          <button
            type="button"
            onClick={() => soundEngine.speakZookeeper(speechText)}
            title="Dengar suara penjaga zoo"
            aria-label="Dengar semula dialog penjaga zoo"
            className="btn-3d-amber hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full sm:flex"
          >
            <Volume2 className="h-5 w-5" />
          </button>

          {/* Compact calm dialogue line */}
          <p className="flex-1 text-center font-display text-xs font-bold leading-snug text-[#1F2A1E] sm:text-left sm:text-sm md:text-[15px]">
            &ldquo;{displaySpeech}&rdquo;
          </p>

          {/* Right compact action buttons */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => soundEngine.speakZookeeper(speechText)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#92400E] sm:hidden"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Dengar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenMap();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-3 py-1.5 font-display text-xs font-extrabold text-[#1F2A1E] shadow-sm hover:bg-[#F1F5F9]"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#15803D]" />
              <span className="hidden sm:inline">Peta</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onPrimaryAction();
              }}
              className="btn-3d-yellow animate-glow-yellow inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 font-display text-xs font-extrabold sm:px-5 sm:py-2 sm:text-sm"
            >
              <Sparkles className="h-4 w-4 text-[#B45309]" />
              <span>{primaryButtonLabel}</span>
              <ArrowRight className="h-4 w-4 text-[#451A03]" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
