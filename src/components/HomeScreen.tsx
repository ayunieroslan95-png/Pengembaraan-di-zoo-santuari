import { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, ArrowRight, Sparkles } from 'lucide-react';
import {
  ANIMALS,
  AnimalId,
  HERO_ZOO_IMAGE,
  WELCOME_ANIMALS,
  WelcomeAnimalInfo,
} from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface HomeScreenProps {
  onStartAdventure: () => void;
}

export function HomeScreen({ onStartAdventure }: HomeScreenProps) {
  const [activeGreeting, setActiveGreeting] = useState<{
    name: string;
    message: string;
  } | null>(null);
  const [activeWalkerId, setActiveWalkerId] = useState<AnimalId | null>(null);

  const handleTapWelcomeAnimal = (animal: WelcomeAnimalInfo) => {
    setActiveGreeting({
      name: animal.name,
      message: animal.greeting,
    });
    soundEngine.playWelcomeAnimalSound(animal.id, animal.greeting);
  };

  const handleTapWalkingAnimal = (id: AnimalId, name: string, soundText: string) => {
    setActiveWalkerId(id);
    setActiveGreeting({
      name,
      message: `${soundText} Hai, saya ${name}!`,
    });
    soundEngine.playAnimalSound(id, true);
    setTimeout(() => setActiveWalkerId(null), 1200);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Slide 1 Hero: 3D Zoo Welcome Gate with Animated Interactive Greeters */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* Left Story Intro Card */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-[#E4DEC9] bg-white p-6 shadow-[0_6px_0_#E4DEC9] sm:p-8 lg:col-span-4">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-[#5C6959]">
              Slide 1 · Selamat Datang ke Zoo
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-[#1F2A1E] text-balance">
              Pengembaraan di Zoo
            </h1>
            <p className="text-base leading-relaxed text-[#4B5848]">
              Lihat gerbang zoo yang bersih dan ceria! Zirafah, Singa, Gajah, Buaya dan Burung Kakak Tua sedang menyambut kedatangan adik.
            </p>

            {/* Interactive Greeting Bubble */}
            <div className="rounded-2xl border border-[#CDE0BE] bg-[#F3F9EE] p-4">
              {activeGreeting ? (
                <div className="animate-pop-in">
                  <p className="font-display text-sm font-extrabold text-[#15803D]">
                    {activeGreeting.name} berkata:
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1F2A1E]">
                    "{activeGreeting.message}"
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 text-sm font-medium text-[#3F4A3C]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>
                    Tekan mana-mana haiwan di gerbang atau haiwan yang berjalan di bawah untuk mendengar suara mereka!
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onStartAdventure();
              }}
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#15803D] px-6 py-4 font-display text-xl font-bold text-white shadow-[0_5px_0_#0F5129] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              <span>Masuk ke Zoo</span>
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Right 3D Interactive Zoo Gate Stage */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#E4DEC9] bg-white shadow-[0_6px_0_#E4DEC9] lg:col-span-8">
          <div className="relative aspect-[16/9] w-full">
            <AnimalImage
              src={HERO_ZOO_IMAGE}
              alt="Gerbang zoo 3D yang bersih dengan Zirafah, Singa, Gajah, Buaya dan Burung Kakak Tua menyambut pelawat"
              className="h-full w-full object-cover"
              fallbackLabel="Gerbang Zoo 3D"
            />

            {/* Floating 3D Interactive Greeter Buttons over the Welcome Animals */}
            {WELCOME_ANIMALS.map((animal, index) => (
              <motion.button
                key={animal.id}
                type="button"
                onClick={() => handleTapWelcomeAnimal(animal)}
                animate={{
                  y: [0, -7, 0],
                }}
                transition={{
                  duration: 2.6 + index * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                style={{
                  left: `${animal.xPercent}%`,
                  top: `${animal.yPercent}%`,
                }}
                aria-label={`Sapa ${animal.name}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-xl border-2 border-white/90 bg-[#1F2A1E]/85 px-2.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-xs hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#FDE68A]" />
                <span className="whitespace-nowrap">{animal.name}</span>
              </motion.button>
            ))}
          </div>

          {/* Clean Welcoming Strip Below Gate */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE7D5] bg-[#FBF9F2] px-5 py-3 text-xs font-semibold text-[#4B5848]">
            <span>Penyambut Tetamu Zoo: Zirafah · Singa · Gajah · Buaya · Burung Kakak Tua</span>
            <span className="text-[#15803D]">Klik nama haiwan pada gambar untuk berinteraksi</span>
          </div>
        </div>
      </section>

      {/* Interactive Strolling 3D Zoo Courtyard (Moving Animals Walking Around!) */}
      <section className="mt-8 overflow-hidden rounded-3xl border-2 border-[#CDE0BE] bg-[#EEF6E7] p-5 shadow-[0_5px_0_#CDE0BE] sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1F2A1E]">
              Taman Haiwan Bergerak — Jom Sapa Rakan Zoo!
            </h2>
            <p className="text-sm font-medium text-[#4B5848]">
              Haiwan-haiwan 3D sedang berjalan-jalan di halaman zoo yang bersih. Tekan untuk berinteraksi!
            </p>
          </div>
        </div>

        {/* Animated Walking Stage */}
        <div className="relative overflow-hidden rounded-2xl border border-[#D4E3C5] bg-gradient-to-b from-[#F5FAEE] via-[#E8F4DC] to-[#DCECC8] p-4 sm:p-6">
          {/* Decorative Sunlit Pathway Strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-4 h-10 bg-[#EDE3C8]/75 border-y border-[#DFD2AE]"
          />

          <div className="relative z-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {ANIMALS.map((animal, idx) => {
              const isSelected = activeWalkerId === animal.id;
              // Alternate horizontal walking sway to make animals look alive & strolling
              const xRange = idx % 2 === 0 ? [-10, 12, -10] : [12, -10, 12];

              return (
                <motion.button
                  key={animal.id}
                  type="button"
                  onClick={() => handleTapWalkingAnimal(animal.id, animal.name, animal.soundText)}
                  animate={
                    isSelected
                      ? { y: [0, -16, 0], scale: [1, 1.07, 1] }
                      : {
                          x: xRange,
                          y: [0, -5, 0, -4, 0],
                        }
                  }
                  transition={
                    isSelected
                      ? { duration: 0.45, ease: 'easeOut' }
                      : {
                          duration: 4.5 + idx * 0.6,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group flex flex-col items-center rounded-2xl border-2 border-white bg-white/95 p-3 text-center shadow-[0_6px_0_#C8DAB6] transition-colors hover:border-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#ECE7D5]">
                    <AnimalImage
                      src={animal.image}
                      alt={`${animal.name} 3D sedang berjalan di zoo`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      fallbackLabel={animal.name}
                      fallbackBg={animal.bgTint}
                    />
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    <span className="font-display text-lg font-extrabold tracking-wide text-[#1F2A1E]">
                      {animal.name}
                    </span>
                    <Volume2 className="h-4 w-4 text-[#15803D]" />
                  </div>
                  <span className="mt-0.5 text-xs font-semibold text-[#5C6959]">
                    {animal.syllables}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
