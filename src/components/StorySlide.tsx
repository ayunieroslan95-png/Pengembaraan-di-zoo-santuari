import { motion } from 'motion/react';
import { Volume2, KeyRound, Map, ArrowLeft, Lock } from 'lucide-react';
import { GOLDEN_KEY_IMAGE, ZOOKEEPER_STORY_IMAGE } from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface StorySlideProps {
  onBackHome: () => void;
  onContinueToMap: () => void;
}

const STORY_NARRATION =
  'Alamak adik-adik! Penjaga zoo telah kehilangan kunci emas untuk membuka pintu keluar zoo. Mari bantu penjaga zoo melengkapkan tiga misi untuk mencari semula kunci tersebut!';

export function StorySlide({ onBackHome, onContinueToMap }: StorySlideProps) {
  const handleSpeakStory = () => {
    soundEngine.playTap();
    soundEngine.speakWord(STORY_NARRATION);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4B5848] hover:text-[#1F2A1E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Gerbang Zoo</span>
        </button>

        <span className="text-sm font-bold text-[#B45309]">
          Slide 2 · Misi Mencari Kunci Zoo
        </span>
      </div>

      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* Left: 3D Zookeeper Scene */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#E4DEC9] bg-white shadow-[0_6px_0_#E4DEC9] lg:col-span-6">
          <AnimalImage
            src={ZOOKEEPER_STORY_IMAGE}
            alt="Penjaga zoo 3D berdiri di sebelah pintu pagar emas yang berkunci mencari kunci yang hilang"
            className="h-full min-h-[300px] w-full object-cover"
            fallbackLabel="Penjaga Zoo 3D"
          />

          {/* Floating Lost Key Target Card */}
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-4 right-4 flex items-center gap-3 rounded-2xl border-2 border-[#FDE68A] bg-[#1F2A1E]/90 p-2.5 pr-4 text-white shadow-xl backdrop-blur-xs"
          >
            <div className="h-14 w-14 overflow-hidden rounded-xl border border-[#F59E0B]">
              <AnimalImage
                src={GOLDEN_KEY_IMAGE}
                alt="Kunci Emas Pintu Keluar Zoo"
                className="h-full w-full object-cover"
                fallbackLabel="Kunci Zoo"
              />
            </div>
            <div>
              <p className="flex items-center gap-1 text-xs font-bold text-[#FDE68A]">
                <Lock className="h-3.5 w-3.5" />
                <span>Kunci Hilang!</span>
              </p>
              <p className="font-display text-sm font-extrabold">
                Kunci Pintu Keluar
              </p>
            </div>
          </motion.div>
        </div>

        {/* Right: Story Dialogue & 3 Missions Plan */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-[#D97706] bg-white p-6 shadow-[0_6px_0_#D97706] sm:p-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-sm font-extrabold text-[#B45309]">
                Pesanan Penjaga Zoo
              </p>
              <button
                type="button"
                onClick={handleSpeakStory}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D7CFBA] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
              >
                <Volume2 className="h-4 w-4 text-[#B45309]" />
                <span>Dengar Cerita</span>
              </button>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-[#1F2A1E] sm:text-4xl text-balance">
              Alamak! Kunci Pintu Keluar Zoo Hilang!
            </h1>

            <div className="mt-4 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-base leading-relaxed text-[#3F4A3C]">
              <p>
                "Halo adik-adik! Penjaga zoo telah <strong>kehilangan kunci emas</strong> untuk membuka pintu keluar zoo. Tanpa kunci ini, kita semua tidak dapat keluar dari zoo!"
              </p>
              <p className="mt-2 font-semibold text-[#92400E]">
                Jom bantu Penjaga Zoo melengkapkan 3 misi untuk mencari semula kunci tersebut:
              </p>
            </div>

            {/* 3 Missions Breakdown */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center gap-3 rounded-2xl border border-[#E4DEC9] bg-[#FBF9F2] px-4 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#15803D] font-display text-sm font-extrabold text-white">
                  1
                </span>
                <div>
                  <p className="font-display text-base font-extrabold text-[#1F2A1E]">
                    Misi 1 · Dengar Bunyi & Teka Haiwan
                  </p>
                  <p className="text-xs font-medium text-[#5C6959]">
                    Cari petunjuk pertama dengan meneka 5 bunyi haiwan zoo.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E4DEC9] bg-[#FBF9F2] px-4 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D97706] font-display text-sm font-extrabold text-white">
                  2
                </span>
                <div>
                  <p className="font-display text-base font-extrabold text-[#1F2A1E]">
                    Misi 2 · Lengkapkan Huruf Perkataan
                  </p>
                  <p className="text-xs font-medium text-[#5C6959]">
                    Cari petunjuk kedua dengan menyeret huruf yang hilang.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E4DEC9] bg-[#FBF9F2] px-4 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0284C7] font-display text-sm font-extrabold text-white">
                  3
                </span>
                <div>
                  <p className="font-display text-base font-extrabold text-[#1F2A1E]">
                    Misi 3 · Padan & Tulis Nama Haiwan
                  </p>
                  <p className="text-xs font-medium text-[#5C6959]">
                    Cari kunci terakhir dengan menulis nama 5 haiwan di zoo!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onContinueToMap();
              }}
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#D97706] px-6 py-4 font-display text-xl font-bold text-white shadow-[0_5px_0_#92400E] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              <KeyRound className="h-6 w-6" />
              <span>Bantu Cari Kunci · Buka Peta Misi</span>
              <Map className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
