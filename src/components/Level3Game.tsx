import { useState, DragEvent } from 'react';
import { Volume2, CheckCircle2, ArrowLeft, ArrowRight, Flag, Keyboard } from 'lucide-react';
import { ANIMALS, ANIMAL_MAP, AnimalId, LEVEL_3_WORD_BANK } from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface Level3GameProps {
  onBackToMap: () => void;
  onCompleteLevel: (stars: number) => void;
  onGoToExit: () => void;
}

const MINI_ALPHABET = [
  'A', 'B', 'D', 'H', 'I', 'K', 'M', 'R', 'S', 'U', 'Y',
];

export function Level3Game({
  onBackToMap,
  onCompleteLevel,
  onGoToExit,
}: Level3GameProps) {
  const [inputs, setInputs] = useState<Record<AnimalId, string>>({
    rusa: '',
    kuda: '',
    badak: '',
    harimau: '',
    buaya: '',
  });
  const [solvedMap, setSolvedMap] = useState<Record<AnimalId, boolean>>({
    rusa: false,
    kuda: false,
    badak: false,
    harimau: false,
    buaya: false,
  });
  const [wrongAnimalId, setWrongAnimalId] = useState<AnimalId | null>(null);
  const [draggedWord, setDraggedWord] = useState<string | null>(null);
  const [hoverAnimalId, setHoverAnimalId] = useState<AnimalId | null>(null);
  const [activeInputId, setActiveInputId] = useState<AnimalId>('rusa');
  const [showHelperKeyboard, setShowHelperKeyboard] = useState(false);
  const [completedNotified, setCompletedNotified] = useState(false);

  const solvedCount = ANIMALS.filter((a) => solvedMap[a.id]).length;
  const allSolved = solvedCount === ANIMALS.length;

  const evaluateWord = (animalId: AnimalId, rawValue: string) => {
    const cleaned = rawValue.trim().toUpperCase();
    const targetName = ANIMAL_MAP[animalId].name;

    setInputs((prev) => ({
      ...prev,
      [animalId]: rawValue.toUpperCase(),
    }));

    if (cleaned === targetName) {
      if (!solvedMap[animalId]) {
        const nextSolved = { ...solvedMap, [animalId]: true };
        setSolvedMap(nextSolved);
        setWrongAnimalId(null);
        soundEngine.playCorrect();
        setTimeout(() => {
          soundEngine.speakWord(targetName);
        }, 250);

        const nextTotal = ANIMALS.filter((a) => nextSolved[a.id]).length;
        if (nextTotal === ANIMALS.length && !completedNotified) {
          setCompletedNotified(true);
          setTimeout(() => {
            soundEngine.playFanfare();
          }, 600);
          onCompleteLevel(5);
        }
      }
      return true;
    }
    return false;
  };

  const handleCheckManual = (animalId: AnimalId) => {
    const isCorrect = evaluateWord(animalId, inputs[animalId]);
    if (!isCorrect && inputs[animalId].trim().length > 0) {
      setWrongAnimalId(animalId);
      soundEngine.playWrong();
      setTimeout(() => setWrongAnimalId(null), 600);
    }
  };

  const handleDropWord = (e: DragEvent<HTMLDivElement>, animalId: AnimalId) => {
    e.preventDefault();
    setHoverAnimalId(null);
    if (solvedMap[animalId]) return;
    const word = e.dataTransfer.getData('text/plain') || draggedWord || '';
    if (word) {
      const ok = evaluateWord(animalId, word);
      if (!ok) {
        setWrongAnimalId(animalId);
        soundEngine.playWrong();
        setTimeout(() => setWrongAnimalId(null), 650);
      }
    }
    setDraggedWord(null);
  };

  const handleHelperKey = (char: string) => {
    if (solvedMap[activeInputId]) return;
    soundEngine.playTap();
    if (char === 'BACK') {
      const current = inputs[activeInputId];
      evaluateWord(activeInputId, current.slice(0, -1));
    } else {
      const nextVal = `${inputs[activeInputId]}${char}`;
      evaluateWord(activeInputId, nextVal);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4B5848] hover:text-[#1F2A1E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Peta Zoo</span>
        </button>

        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#4B5848] tabular-nums">
          <span>Level 3: Padan & Tulis Nama Haiwan</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#15803D]">Selesai: {solvedCount} / {ANIMALS.length}</span>
        </div>
      </div>

      {/* Provided Word Bank */}
      <section className="mb-6 rounded-3xl border-2 border-[#E4DEC9] bg-white p-5 shadow-[0_4px_0_#E4DEC9]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#1F2A1E]">
              Taman Haiwan Zoo: Padan dan Tulis Perkataan
            </h1>
            <p className="text-sm font-medium text-[#5C6959]">
              Lihat perkataan yang disediakan di bawah, kemudian tulis perkataan itu di tempat kosong bawah setiap gambar haiwan (atau seret kad perkataan).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setShowHelperKeyboard((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D7CFBA] bg-[#FBF9F2] px-3.5 py-2 text-xs font-bold text-[#1F2A1E] hover:bg-[#F3EFE2]"
          >
            <Keyboard className="h-4 w-4 text-[#15803D]" />
            <span>{showHelperKeyboard ? 'Tutup Papan Huruf' : 'Papan Huruf Skrin'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {LEVEL_3_WORD_BANK.map((wordId) => {
            const animal = ANIMAL_MAP[wordId];
            const isMatched = solvedMap[wordId];
            return (
              <button
                key={wordId}
                type="button"
                draggable={!isMatched}
                onDragStart={(e) => {
                  setDraggedWord(animal.name);
                  e.dataTransfer.setData('text/plain', animal.name);
                }}
                onClick={() => {
                  soundEngine.playTap();
                  soundEngine.speakWord(animal.name);
                }}
                className={`inline-flex items-center gap-2 rounded-2xl border-2 px-5 py-2.5 font-display text-xl font-extrabold tracking-wider transition-transform ${
                  isMatched
                    ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] line-through opacity-75'
                    : 'cursor-grab border-[#D97706] bg-[#FFFBEB] text-[#92400E] shadow-[0_3px_0_#D97706] hover:-translate-y-0.5 active:cursor-grabbing'
                }`}
              >
                {isMatched ? (
                  <CheckCircle2 className="h-5 w-5 text-[#15803D]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#B45309]" />
                )}
                <span>{animal.name}</span>
              </button>
            );
          })}
        </div>

        {/* Optional On-Screen Letter Helper for touch devices */}
        {showHelperKeyboard && (
          <div className="mt-4 rounded-2xl border border-[#E4DEC9] bg-[#FBF9F2] p-3">
            <p className="mb-2 text-xs font-bold text-[#5C6959]">
              Menulis untuk haiwan aktif (klik mana-mana kotak kosong dahulu):
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {MINI_ALPHABET.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleHelperKey(ch)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D7CFBA] bg-white font-display text-lg font-extrabold text-[#1F2A1E] shadow-xs hover:bg-[#EEF6E7]"
                >
                  {ch}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleHelperKey('BACK')}
                className="flex h-11 items-center justify-center rounded-xl border border-[#D7CFBA] bg-[#FEF2F2] px-4 font-display text-sm font-bold text-[#991B1B]"
              >
                Padam
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Single Unified Zoo Park Scene with all 5 animals + blank input boxes underneath */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#CDE0BE] bg-[#EEF6E7] p-5 shadow-[0_6px_0_#CDE0BE] sm:p-8">
        {/* Subtle Scenic Zoo Backdrop Elements */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E6C8] pb-3">
          <div className="flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 36 36" className="h-7 w-7 text-[#15803D]">
              <circle cx="18" cy="14" r="10" fill="currentColor" opacity="0.2" />
              <path d="M18 4 C12 4 8 9 8 14 C8 19 13 22 18 22 C23 22 28 19 28 14 C28 9 24 4 18 4 Z" fill="#15803D" />
              <rect x="16" y="21" width="4" height="11" rx="2" fill="#8B5A2B" />
            </svg>
            <h2 className="font-display text-xl font-extrabold text-[#1F2A1E]">
              Kawasan Zoo — 5 Haiwan Menanti Nama Mereka!
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#4B5848]">
            Klik gambar haiwan untuk dengar bunyinya
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {ANIMALS.map((animal) => {
            const isSolved = solvedMap[animal.id];
            const isWrong = wrongAnimalId === animal.id;
            const isHovered = hoverAnimalId === animal.id;
            const isActive = activeInputId === animal.id;

            return (
              <div
                key={animal.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverAnimalId(animal.id);
                }}
                onDragLeave={() => setHoverAnimalId(null)}
                onDrop={(e) => handleDropWord(e, animal.id)}
                className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-3.5 transition-all ${
                  isSolved
                    ? 'border-[#15803D] shadow-[0_4px_0_#15803D]'
                    : isWrong
                      ? 'animate-soft-shake border-[#DC2626] shadow-[0_4px_0_#DC2626]'
                      : isHovered
                        ? 'border-[#D97706] bg-[#FFFBEB] shadow-[0_4px_0_#D97706]'
                        : isActive
                          ? 'border-[#D97706] shadow-[0_4px_0_#E4DEC9]'
                          : 'border-[#D9D1B8] shadow-[0_4px_0_#D9D1B8]'
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#5C6959]">
                    <span>{animal.habitatLabel}</span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 text-[#15803D]">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Betul</span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playAnimalSound(animal.id, false);
                      setActiveInputId(animal.id);
                    }}
                    className="group relative w-full overflow-hidden rounded-xl border border-[#ECE7D5]"
                    aria-label={`Dengar bunyi haiwan di ${animal.habitatLabel}`}
                  >
                    <AnimalImage
                      src={animal.image}
                      alt={`Haiwan di ${animal.habitatLabel}`}
                      className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      fallbackLabel={animal.habitatLabel}
                      fallbackBg={animal.bgTint}
                    />
                  </button>
                </div>

                {/* Blank Writing Space Underneath */}
                <div className="mt-3">
                  <label
                    htmlFor={`input-${animal.id}`}
                    className="mb-1 block text-xs font-bold text-[#4B5848]"
                  >
                    Tulis nama haiwan:
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id={`input-${animal.id}`}
                      type="text"
                      value={inputs[animal.id]}
                      disabled={isSolved}
                      onFocus={() => setActiveInputId(animal.id)}
                      onChange={(e) => evaluateWord(animal.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleCheckManual(animal.id);
                        }
                      }}
                      placeholder="Tulis di sini..."
                      autoComplete="off"
                      spellCheck={false}
                      className={`w-full rounded-xl border-2 px-3 py-2.5 text-center font-display text-lg font-extrabold uppercase tracking-wider outline-none transition-colors ${
                        isSolved
                          ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                          : isWrong
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#C9C1AA] bg-[#FBF9F2] text-[#1F2A1E] focus:border-[#15803D] focus:bg-white'
                      }`}
                    />
                  </div>
                  {isWrong && (
                    <p className="mt-1 text-center text-xs font-bold text-[#DC2626]">
                      Belum tepat, cuba semak ejaan!
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Exit Gate Unlock Banner when all 5 are solved */}
        {allSolved && (
          <div className="animate-pop-in mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#15803D] bg-white p-6 shadow-[0_5px_0_#15803D]">
            <div>
              <p className="text-sm font-bold text-[#15803D]">Semua 5 Haiwan Selesai!</p>
              <h3 className="font-display text-2xl font-extrabold text-[#1F2A1E]">
                Tahniah! Pintu Keluar Zoo Kini Dibuka
              </h3>
              <p className="mt-1 text-sm text-[#4B5848]">
                Adik telah mengenal dan menulis kesemua perkataan haiwan: Rusa, Kuda, Badak, Harimau dan Buaya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playFanfare();
                onGoToExit();
              }}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-[#B45309] px-7 py-4 font-display text-lg font-bold text-white shadow-[0_4px_0_#78350F] hover:-translate-y-0.5 whitespace-nowrap"
            >
              <Flag className="h-5 w-5" />
              <span>Terus ke Pintu Keluar Zoo</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
