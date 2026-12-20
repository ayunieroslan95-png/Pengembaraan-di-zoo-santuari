import { motion } from 'motion/react';
import { Award, RotateCcw, Map, Volume2, KeyRound } from 'lucide-react';
import { ANIMALS, GOLDEN_KEY_IMAGE } from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface ExitScreenProps {
  starsByLevel: Record<number, number>;
  onBackToMap: () => void;
  onRestartAll: () => void;
}

export function ExitScreen({
  starsByLevel,
  onBackToMap,
  onRestartAll,
}: ExitScreenProps) {
  const totalStars =
    (starsByLevel[1] || 0) + (starsByLevel[2] || 0) + (starsByLevel[3] || 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="animate-pop-in rounded-3xl border-2 border-[#D97706] bg-white p-6 text-center shadow-[0_6px_0_#D97706] sm:p-10">
        {/* 3D Golden Master Key Found Showcase */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto h-36 w-36 overflow-hidden rounded-3xl border-4 border-[#FDE68A] shadow-xl"
        >
          <AnimalImage
            src={GOLDEN_KEY_IMAGE}
            alt="Kunci Emas Pintu Keluar Zoo Berjaya Ditemui"
            className="h-full w-full object-cover"
            fallbackLabel="Kunci Emas Zoo"
          />
        </motion.div>

        <div className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#B45309]">
          <KeyRound className="h-4 w-4" />
          <span>Kunci Emas Ditemui</span>
          <span aria-hidden="true">·</span>
          <Award className="h-4 w-4" />
          <span>Sijil Penjelajah Zoo Cilik</span>
        </div>

        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1F2A1E] sm:text-4xl text-balance">
          Tahniah! Penjaga Zoo Dapat Kunci Semula & Pintu Keluar Dibuka!
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-base text-[#4B5848]">
          Terima kasih adik kerana melengkapkan Misi 1, Misi 2 dan Misi 3! Jumlah bintang terkumpul ialah{' '}
          <strong className="text-[#15803D] tabular-nums">
            {totalStars} / 15
          </strong>
          .
        </p>

        {/* Mastered Vocabulary Showcase */}
        <div className="mt-8">
          <h2 className="font-display text-lg font-extrabold text-[#1F2A1E]">
            5 Perkataan Haiwan 3D yang Adik Sudah Kuasai
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ANIMALS.map((animal) => (
              <button
                key={animal.id}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  soundEngine.speakWord(animal.name);
                }}
                className="flex flex-col items-center rounded-2xl border-2 border-[#CDE0BE] bg-[#FBF9F2] p-3 transition-transform hover:-translate-y-0.5"
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#E4DEC9]">
                  <AnimalImage
                    src={animal.image}
                    alt={animal.name}
                    className="h-full w-full object-cover"
                    fallbackLabel={animal.name}
                    fallbackBg={animal.bgTint}
                  />
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 font-display text-base font-extrabold text-[#15803D]">
                  <span>{animal.name}</span>
                  <Volume2 className="h-4 w-4" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onBackToMap();
            }}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#D7CFBA] bg-white px-6 py-3.5 font-display text-base font-bold text-[#1F2A1E] hover:bg-[#F7F4EA]"
          >
            <Map className="h-5 w-5" />
            <span>Lihat Peta Zoo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onRestartAll();
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#15803D] px-7 py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#0F5129] hover:-translate-y-0.5"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Main Semula Pengembaraan</span>
          </button>
        </div>
      </section>
    </main>
  );
}
