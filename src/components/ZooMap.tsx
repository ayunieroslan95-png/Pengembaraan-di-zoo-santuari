import { motion } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  Play,
  Flag,
  KeyRound,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { ScreenId } from './TopBar';
import {
  ANIMALS,
  GOLDEN_KEY_IMAGE,
  ZOO_WINDING_MAP_IMAGE,
} from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface ZooMapProps {
  unlockedLevel: number;
  completedLevels: Record<number, boolean>;
  starsByLevel: Record<number, number>;
  teacherUnlockAll: boolean;
  onToggleTeacherUnlock: () => void;
  onSelectScreen: (screen: ScreenId) => void;
}

export function ZooMap({
  unlockedLevel,
  completedLevels,
  starsByLevel,
  teacherUnlockAll,
  onToggleTeacherUnlock,
  onSelectScreen,
}: ZooMapProps) {
  const allCompleted = Boolean(
    completedLevels[1] && completedLevels[2] && completedLevels[3]
  );
  const completedCount =
    (completedLevels[1] ? 1 : 0) +
    (completedLevels[2] ? 1 : 0) +
    (completedLevels[3] ? 1 : 0);
  const totalStars =
    (starsByLevel[1] || 0) + (starsByLevel[2] || 0) + (starsByLevel[3] || 0);

  const activeStep = allCompleted ? 4 : unlockedLevel;

  const stations = [
    {
      level: 1,
      screen: 'LEVEL_1' as ScreenId,
      title: 'Misi 1: Dengar & Teka',
      desc: 'Teka 5 bunyi haiwan untuk mendapatkan petunjuk kunci pertama.',
      questionCount: '5 Soalan',
      unlocked: unlockedLevel >= 1 || teacherUnlockAll,
      completed: Boolean(completedLevels[1]),
      stars: starsByLevel[1] || 0,
      animalThumb: ANIMALS[0], // Rusa 3D
      mapX: 25,
      mapY: 36,
    },
    {
      level: 2,
      screen: 'LEVEL_2' as ScreenId,
      title: 'Misi 2: Lengkapkan Huruf',
      desc: 'Seret dan lepas huruf yang hilang untuk petunjuk kunci kedua.',
      questionCount: '5 Soalan',
      unlocked: unlockedLevel >= 2 || teacherUnlockAll,
      completed: Boolean(completedLevels[2]),
      stars: starsByLevel[2] || 0,
      animalThumb: ANIMALS[3], // Harimau 3D
      mapX: 51,
      mapY: 64,
    },
    {
      level: 3,
      screen: 'LEVEL_3' as ScreenId,
      title: 'Misi 3: Padan & Tulis',
      desc: 'Tulis nama 5 haiwan di taman zoo untuk menemui Kunci Emas!',
      questionCount: '5 Haiwan',
      unlocked: unlockedLevel >= 3 || teacherUnlockAll,
      completed: Boolean(completedLevels[3]),
      stars: starsByLevel[3] || 0,
      animalThumb: ANIMALS[4], // Buaya 3D
      mapX: 73,
      mapY: 33,
    },
  ];

  const exitUnlocked = allCompleted || teacherUnlockAll;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header Row */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#5C6959]">
            Slide 3 · Peta Bengkang-Bengkok Mencari Kunci Zoo
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#1F2A1E] sm:text-4xl text-balance">
            Peta Pengembaraan di Zoo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onSelectScreen('STORY');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B45309] hover:underline"
          >
            <BookOpen className="h-4 w-4" />
            <span>Lihat Cerita Kunci Hilang</span>
          </button>

          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-sm font-bold text-[#92400E] tabular-nums">
            <KeyRound className="h-4 w-4 text-[#D97706]" />
            <span>Kunci: {completedCount} / 3 Misi</span>
            <span aria-hidden="true">·</span>
            <span>Bintang: {totalStars} / 15</span>
          </div>
        </div>
      </div>

      {/* Interactive 3D Winding Diorama Map Stage */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#C8D8B9] bg-[#E8F2DF] shadow-[0_6px_0_#C8D8B9]">
        <div className="relative aspect-[16/9] min-h-[300px] w-full">
          <AnimalImage
            src={ZOO_WINDING_MAP_IMAGE}
            alt="Peta diorama 3D zoo yang bengkang-bengkok merentasi taman dan jambatan"
            className="h-full w-full object-cover"
            fallbackLabel="Peta Diorama Zoo 3D"
          />

          {/* Subtle vignette for crisp node contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15"
          />

          {/* Winding Bengkang-Bengkok Glowing SVG Trail connecting Start -> Misi 1 -> Misi 2 -> Misi 3 -> Exit */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 562"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Outer warm path border */}
            <path
              d="M 105 425 C 145 305, 195 200, 250 202 C 335 204, 415 390, 510 360 C 605 330, 645 170, 730 185 C 820 200, 845 330, 900 325"
              fill="none"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Animated golden trail line */}
            <motion.path
              d="M 105 425 C 145 305, 195 200, 250 202 C 335 204, 415 390, 510 360 C 605 330, 645 170, 730 185 C 820 200, 845 330, 900 325"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="7"
              strokeDasharray="16 14"
              strokeLinecap="round"
              animate={{ strokeDashoffset: [0, -60] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
            />
          </svg>

          {/* Animated Moving Clouds / Birds across 3D sky */}
          <motion.div
            aria-hidden="true"
            animate={{ x: ['-10%', '110%'], y: [0, -8, 0, 6, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute top-[9%] left-0 z-10 hidden sm:flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#15803D] shadow-sm"
          >
            <span>Burung Zoo Terbang</span>
          </motion.div>

          {/* Entry Node (Pintu Masuk) */}
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ left: '10.5%', top: '75.5%' }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex flex-col items-center rounded-2xl border-2 border-white bg-[#15803D] px-3 py-1.5 text-white shadow-lg">
              <span className="font-display text-xs font-extrabold whitespace-nowrap sm:text-sm">
                Pintu Masuk
              </span>
            </div>
          </motion.div>

          {/* Interactive 3D Floating Mission Nodes (Misi 1, 2, 3) */}
          {stations.map((st, idx) => {
            const isCurrent = activeStep === st.level;
            return (
              <motion.button
                key={st.level}
                type="button"
                disabled={!st.unlocked}
                onClick={() => {
                  soundEngine.playTap();
                  onSelectScreen(st.screen);
                }}
                animate={{
                  y: isCurrent ? [0, -10, 0] : [0, -5, 0],
                  scale: isCurrent ? [1, 1.05, 1] : 1,
                }}
                transition={{
                  duration: isCurrent ? 1.9 : 2.8 + idx * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={st.unlocked ? { scale: 1.1 } : undefined}
                style={{ left: `${st.mapX}%`, top: `${st.mapY}%` }}
                aria-label={`${st.title} - ${st.completed ? 'Selesai' : st.unlocked ? 'Sedia dimainkan' : 'Terkunci'}`}
                className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  st.unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-90'
                }`}
              >
                <div
                  className={`relative h-14 w-14 overflow-hidden rounded-2xl border-3 shadow-xl sm:h-16 sm:w-16 ${
                    st.completed
                      ? 'border-[#22C55E] ring-4 ring-[#22C55E]/35'
                      : st.unlocked
                        ? 'border-[#F59E0B] ring-4 ring-[#F59E0B]/45'
                        : 'border-[#CBD5E1] grayscale'
                  }`}
                >
                  <AnimalImage
                    src={st.animalThumb.image}
                    alt={st.title}
                    className="h-full w-full object-cover"
                    fallbackLabel={`M${st.level}`}
                  />
                  {!st.unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <Lock className="h-5 w-5 text-white" />
                    </div>
                  )}
                  {st.completed && (
                    <div className="absolute bottom-0.5 right-0.5 rounded-full bg-white p-0.5 text-[#15803D]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  )}
                </div>

                <span
                  className={`rounded-lg border border-white/80 px-2.5 py-0.5 font-display text-xs font-extrabold shadow-md whitespace-nowrap sm:text-sm ${
                    st.completed
                      ? 'bg-[#15803D] text-white'
                      : st.unlocked
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#475569] text-white'
                  }`}
                >
                  Misi {st.level}
                </span>
              </motion.button>
            );
          })}

          {/* Interactive 3D Floating Exit Gate + Golden Key Node */}
          <motion.button
            type="button"
            disabled={!exitUnlocked}
            onClick={() => {
              soundEngine.playFanfare();
              onSelectScreen('EXIT');
            }}
            animate={
              exitUnlocked
                ? { y: [0, -10, 0], scale: [1, 1.07, 1] }
                : { y: [0, -4, 0] }
            }
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ left: '90%', top: '58%' }}
            aria-label="Pintu Keluar Zoo"
            className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 ${
              exitUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-90'
            }`}
          >
            <div
              className={`relative h-14 w-14 overflow-hidden rounded-2xl border-3 shadow-xl sm:h-16 sm:w-16 ${
                exitUnlocked
                  ? 'border-[#FDE68A] ring-4 ring-[#F59E0B]/50'
                  : 'border-[#CBD5E1] grayscale'
              }`}
            >
              <AnimalImage
                src={GOLDEN_KEY_IMAGE}
                alt="Pintu Keluar Zoo dan Kunci Emas"
                className="h-full w-full object-cover"
                fallbackLabel="Keluar"
              />
              {!exitUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Lock className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
            <span
              className={`rounded-lg border border-white/80 px-2.5 py-0.5 font-display text-xs font-extrabold shadow-md whitespace-nowrap sm:text-sm ${
                exitUnlocked
                  ? 'bg-[#B45309] text-white'
                  : 'bg-[#475569] text-white'
              }`}
            >
              Pintu Keluar
            </span>
          </motion.button>
        </div>
      </section>

      {/* Clean Mission Cards Below the 3D Diorama Map */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stations.map((st) => {
          const isCurrent = st.unlocked && !st.completed;
          return (
            <div
              key={st.level}
              className={`flex flex-col justify-between rounded-2xl border-2 p-4 ${
                st.completed
                  ? 'border-[#15803D] bg-white shadow-[0_4px_0_#15803D]'
                  : st.unlocked
                    ? 'border-[#D97706] bg-white shadow-[0_5px_0_#D97706]'
                    : 'border-[#D9D1B8] bg-[#F7F4EA] opacity-85'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span
                    className={
                      st.completed
                        ? 'text-[#15803D]'
                        : st.unlocked
                          ? 'text-[#B45309]'
                          : 'text-[#6B7280]'
                    }
                  >
                    {st.questionCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {st.completed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                        <span className="text-[#15803D]">
                          Selesai · {st.stars}/5
                        </span>
                      </>
                    ) : st.unlocked ? (
                      <span className="text-[#B45309]">Sedia Dimainkan</span>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-[#6B7280]" />
                        <span className="text-[#6B7280]">Terkunci</span>
                      </>
                    )}
                  </span>
                </div>

                <h2 className="mt-2 font-display text-lg font-extrabold text-[#1F2A1E]">
                  {st.title}
                </h2>
                <p className="mt-1 text-sm leading-snug text-[#4B5848]">
                  {st.desc}
                </p>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  disabled={!st.unlocked}
                  onClick={() => {
                    soundEngine.playTap();
                    onSelectScreen(st.screen);
                  }}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-transform whitespace-nowrap ${
                    st.unlocked
                      ? isCurrent
                        ? 'bg-[#D97706] text-white shadow-[0_3px_0_#92400E] hover:-translate-y-0.5'
                        : 'bg-[#15803D] text-white shadow-[0_3px_0_#0F5129] hover:-translate-y-0.5'
                      : 'bg-[#E5E0D0] text-[#6B7280] cursor-not-allowed'
                  }`}
                >
                  {st.unlocked ? (
                    <Play className="h-4 w-4 fill-current" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span>
                    {st.completed
                      ? 'Main Semula'
                      : st.unlocked
                        ? `Mula Misi ${st.level}`
                        : `Siapkan Misi ${st.level - 1}`}
                  </span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Exit Card */}
        <div
          className={`flex flex-col justify-between rounded-2xl border-2 p-4 ${
            exitUnlocked
              ? 'border-[#B45309] bg-[#FFFBEB] shadow-[0_5px_0_#D97706]'
              : 'border-[#D9D1B8] bg-[#F7F4EA] opacity-85'
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#B45309]">Tamat</span>
              <span className="inline-flex items-center gap-1 text-[#B45309]">
                {exitUnlocked ? (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>Kunci Ditemui!</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-[#6B7280]" />
                    <span className="text-[#6B7280]">Terkunci</span>
                  </>
                )}
              </span>
            </div>

            <h2 className="mt-2 font-display text-lg font-extrabold text-[#1F2A1E]">
              Pintu Keluar Zoo
            </h2>
            <p className="mt-1 text-sm leading-snug text-[#4B5848]">
              {exitUnlocked
                ? 'Kunci Emas sudah ditemui! Buka Pintu Keluar Zoo sekarang.'
                : 'Lengkapkan Misi 1, 2 dan 3 untuk mendapatkan Kunci Emas.'}
            </p>
          </div>

          <div className="mt-4">
            <button
              type="button"
              disabled={!exitUnlocked}
              onClick={() => {
                soundEngine.playFanfare();
                onSelectScreen('EXIT');
              }}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold whitespace-nowrap ${
                exitUnlocked
                  ? 'bg-[#B45309] text-white shadow-[0_3px_0_#78350F] hover:-translate-y-0.5'
                  : 'bg-[#E5E0D0] text-[#6B7280] cursor-not-allowed'
              }`}
            >
              <Flag className="h-4 w-4" />
              <span>Buka Pintu Keluar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C6959]">
        <span>
          Laluan bengkang-bengkok: Pintu Masuk · Misi 1 · Misi 2 · Misi 3 · Pintu Keluar Zoo
        </span>
        <button
          type="button"
          onClick={onToggleTeacherUnlock}
          className="font-semibold text-[#15803D] underline-offset-4 hover:underline"
        >
          {teacherUnlockAll
            ? 'Tutup Mod Guru (Ikut Urutan)'
            : 'Mod Guru: Buka Semua Misi'}
        </button>
      </div>
    </main>
  );
}
