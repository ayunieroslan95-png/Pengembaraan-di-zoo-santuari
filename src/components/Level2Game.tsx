import { useState, useEffect, DragEvent } from 'react';
import { Volume2, ArrowLeft, ArrowRight, RotateCcw, CheckCircle2, Star } from 'lucide-react';
import { ANIMAL_MAP, LEVEL_2_QUESTIONS } from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface Level2GameProps {
  onBackToMap: () => void;
  onCompleteLevel: (stars: number) => void;
  onGoToNextLevel: () => void;
}

interface PlacedTile {
  poolIndex: number;
  letter: string;
}

export function Level2Game({
  onBackToMap,
  onCompleteLevel,
  onGoToNextLevel,
}: Level2GameProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  // Map of patternIndex -> PlacedTile | null
  const [placedLetters, setPlacedLetters] = useState<Record<number, PlacedTile | null>>({});
  const [draggedTile, setDraggedTile] = useState<{ poolIndex: number; letter: string } | null>(null);
  const [hoverSlotIndex, setHoverSlotIndex] = useState<number | null>(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [wrongState, setWrongState] = useState(false);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQuestion = LEVEL_2_QUESTIONS[questionIndex];
  const targetAnimal = ANIMAL_MAP[currentQuestion.animalId];

  const missingIndices = currentQuestion.pattern
    .map((ch, idx) => (ch === null ? idx : -1))
    .filter((idx) => idx !== -1);

  const usedPoolIndices = new Set(
    Object.values(placedLetters)
      .filter((item): item is PlacedTile => Boolean(item))
      .map((item) => item.poolIndex)
  );

  // Reset per question
  useEffect(() => {
    setPlacedLetters({});
    setWrongState(false);
    setSolved(false);
    setHadWrongAttempt(false);
  }, [questionIndex]);

  // Auto-check whenever all missing slots are filled
  useEffect(() => {
    if (solved) return;
    const allFilled = missingIndices.every((idx) => Boolean(placedLetters[idx]));
    if (!allFilled) {
      setWrongState(false);
      return;
    }

    const formedWord = currentQuestion.pattern
      .map((ch, idx) => (ch !== null ? ch : placedLetters[idx]?.letter || ''))
      .join('');

    if (formedWord === targetAnimal.name) {
      setSolved(true);
      setWrongState(false);
      if (!hadWrongAttempt) {
        setFirstTryCorrectCount((prev) => prev + 1);
      }
      soundEngine.playCorrect();
      setTimeout(() => {
        soundEngine.speakWord(targetAnimal.name);
      }, 280);
    } else {
      setWrongState(true);
      setHadWrongAttempt(true);
      soundEngine.playWrong();
    }
  }, [placedLetters, solved, currentQuestion, targetAnimal.name, hadWrongAttempt, missingIndices]);

  const placeLetterInSlot = (slotIdx: number, poolIndex: number, letter: string) => {
    if (solved) return;
    soundEngine.playTap();
    setPlacedLetters((prev) => {
      const next = { ...prev };
      // If this pool tile was already in another slot, clear old slot first
      for (const key of Object.keys(next)) {
        const k = Number(key);
        if (next[k]?.poolIndex === poolIndex) {
          next[k] = null;
        }
      }
      next[slotIdx] = { poolIndex, letter };
      return next;
    });
  };

  const handleTapPoolTile = (poolIndex: number, letter: string) => {
    if (solved || usedPoolIndices.has(poolIndex)) return;
    const firstEmptySlot = missingIndices.find((idx) => !placedLetters[idx]);
    if (firstEmptySlot !== undefined) {
      placeLetterInSlot(firstEmptySlot, poolIndex, letter);
    }
  };

  const handleClearSlot = (slotIdx: number) => {
    if (solved || !placedLetters[slotIdx]) return;
    soundEngine.playTap();
    setPlacedLetters((prev) => ({
      ...prev,
      [slotIdx]: null,
    }));
    setWrongState(false);
  };

  const handleResetSlots = () => {
    if (solved) return;
    soundEngine.playTap();
    setPlacedLetters({});
    setWrongState(false);
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, poolIndex: number, letter: string) => {
    if (solved || usedPoolIndices.has(poolIndex)) return;
    setDraggedTile({ poolIndex, letter });
    e.dataTransfer.setData('text/plain', JSON.stringify({ poolIndex, letter }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnSlot = (e: DragEvent<HTMLButtonElement>, slotIdx: number) => {
    e.preventDefault();
    setHoverSlotIndex(null);
    if (solved) return;
    try {
      const raw = e.dataTransfer.getData('text/plain');
      const parsed = raw ? (JSON.parse(raw) as { poolIndex: number; letter: string }) : draggedTile;
      if (parsed) {
        placeLetterInSlot(slotIdx, parsed.poolIndex, parsed.letter);
      }
    } catch {
      if (draggedTile) {
        placeLetterInSlot(slotIdx, draggedTile.poolIndex, draggedTile.letter);
      }
    }
    setDraggedTile(null);
  };

  const handleNext = () => {
    soundEngine.playTap();
    if (questionIndex + 1 < LEVEL_2_QUESTIONS.length) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      const stars = Math.max(3, firstTryCorrectCount);
      setFinished(true);
      soundEngine.playFanfare();
      onCompleteLevel(stars);
    }
  };

  if (finished) {
    const earnedStars = Math.max(3, firstTryCorrectCount);
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="animate-pop-in rounded-3xl border-2 border-[#15803D] bg-white p-8 text-center shadow-[0_6px_0_#15803D]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
            <Star className="h-9 w-9 fill-current" />
          </div>
          <p className="mt-4 text-sm font-bold text-[#15803D]">Level 2 Selesai</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#1F2A1E]">
            Hebat! Adik Pandai Mengeja Semua Nama Haiwan
          </h1>
          <p className="mt-3 text-base text-[#4B5848]">
            Kesemua 5 perkataan berjaya dilengkapkan dengan tepat. Bintang diperoleh: <strong className="tabular-nums">{earnedStars} / 5</strong>.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#D7CFBA] bg-white px-6 py-3.5 font-display text-base font-bold text-[#1F2A1E] hover:bg-[#F7F4EA]"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Kembali ke Peta</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onGoToNextLevel();
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#15803D] px-7 py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#0F5129] hover:-translate-y-0.5"
            >
              <span>Terus ke Level 3</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#4B5848] hover:text-[#1F2A1E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Peta Zoo</span>
        </button>

        <div className="text-sm font-bold text-[#4B5848] tabular-nums">
          <span>Level 2: Lengkapkan Perkataan</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Soalan {questionIndex + 1} / {LEVEL_2_QUESTIONS.length}</span>
        </div>
      </div>

      {/* Progress Segments */}
      <div className="mb-6 grid grid-cols-5 gap-2">
        {LEVEL_2_QUESTIONS.map((q, idx) => (
          <div
            key={q.animalId}
            className={`h-2.5 rounded-full transition-colors ${
              idx < questionIndex
                ? 'bg-[#15803D]'
                : idx === questionIndex
                  ? solved
                    ? 'bg-[#15803D]'
                    : 'bg-[#D97706]'
                  : 'bg-[#E4DEC9]'
            }`}
          />
        ))}
      </div>

      <section className="rounded-3xl border-2 border-[#E4DEC9] bg-white p-5 shadow-[0_6px_0_#E4DEC9] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <h1 className="font-display text-2xl font-extrabold text-[#1F2A1E] sm:text-3xl text-balance">
            Lengkapkan nama haiwan ini
          </h1>
          <p className="mt-1 text-sm font-medium text-[#5C6959]">
            Seret dan lepas (drag & drop) atau tekan huruf di bawah untuk mengisi petak kosong.
          </p>

          {/* Animal Image + Hint Speaker */}
          <div className="mt-5 flex flex-col items-center">
            <div className="w-52 overflow-hidden rounded-2xl border-2 border-[#ECE7D5] sm:w-60">
              <AnimalImage
                src={targetAnimal.image}
                alt={`Gambar ${targetAnimal.name}`}
                className="aspect-square w-full object-cover"
                fallbackLabel={targetAnimal.name}
                fallbackBg={targetAnimal.bgTint}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playAnimalSound(targetAnimal.id, true);
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#D7CFBA] bg-[#FBF9F2] px-4 py-2 text-xs font-bold text-[#1F2A1E] hover:bg-[#F3EFE2]"
            >
              <Volume2 className="h-4 w-4 text-[#15803D]" />
              <span>Dengar Bunyi & Sebutan</span>
            </button>
          </div>

          {/* Word Pattern Slots */}
          <div
            className={`mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${
              wrongState ? 'animate-soft-shake' : ''
            }`}
          >
            {currentQuestion.pattern.map((fixedChar, idx) => {
              if (fixedChar !== null) {
                return (
                  <div
                    key={idx}
                    className="flex h-14 w-12 items-center justify-center rounded-2xl border-2 border-[#D7CFBA] bg-[#F7F4EA] font-display text-3xl font-extrabold text-[#1F2A1E] sm:h-16 sm:w-14"
                  >
                    {fixedChar}
                  </div>
                );
              }

              const placed = placedLetters[idx];
              const expectedChar = targetAnimal.name[idx];
              const isSlotWrong = wrongState && placed && placed.letter !== expectedChar;
              const isHovered = hoverSlotIndex === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleClearSlot(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoverSlotIndex(idx);
                  }}
                  onDragLeave={() => setHoverSlotIndex(null)}
                  onDrop={(e) => handleDropOnSlot(e, idx)}
                  aria-label={
                    placed
                      ? `Huruf ${placed.letter} diletak. Tekan untuk keluarkan.`
                      : 'Petak huruf kosong'
                  }
                  className={`flex h-14 w-12 items-center justify-center rounded-2xl border-2 font-display text-3xl font-extrabold transition-colors sm:h-16 sm:w-14 ${
                    solved
                      ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                      : isSlotWrong
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : placed
                          ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] shadow-[0_3px_0_#D97706]'
                          : isHovered
                            ? 'border-[#15803D] bg-[#EEF6E7] border-dashed'
                            : 'border-[#B8AF96] bg-white border-dashed text-[#A3A89E]'
                  }`}
                >
                  {placed ? placed.letter : '?'}
                </button>
              );
            })}
          </div>

          {/* Letter Pool Tray */}
          <div className="mt-7 w-full max-w-xl rounded-2xl border border-[#ECE7D5] bg-[#FBF9F2] p-5">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#5C6959]">
              <span>Pilihan Huruf (Seret ke petak atau tekan huruf):</span>
              {!solved && Object.values(placedLetters).some(Boolean) && (
                <button
                  type="button"
                  onClick={handleResetSlots}
                  className="inline-flex items-center gap-1 text-[#B45309] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Kosongkan</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {currentQuestion.tilePool.map((letter, poolIdx) => {
                const isUsed = usedPoolIndices.has(poolIdx);
                return (
                  <button
                    key={`${questionIndex}-${poolIdx}`}
                    type="button"
                    draggable={!isUsed && !solved}
                    disabled={isUsed || solved}
                    onDragStart={(e) => handleDragStart(e, poolIdx, letter)}
                    onClick={() => handleTapPoolTile(poolIdx, letter)}
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 font-display text-2xl font-extrabold transition-transform sm:h-16 sm:w-16 ${
                      isUsed
                        ? 'border-[#E4DEC9] bg-[#EFECE1] text-[#B8B2A1] cursor-default'
                        : 'cursor-grab border-[#D97706] bg-white text-[#1F2A1E] shadow-[0_4px_0_#D97706] hover:-translate-y-0.5 active:translate-y-0 active:cursor-grabbing'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback Area */}
          <div className="mt-6 w-full max-w-xl min-h-[68px]">
            {solved ? (
              <div className="animate-pop-in flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-left">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 shrink-0 text-[#15803D]" />
                  <div>
                    <p className="font-display text-xl font-extrabold text-[#15803D]">
                      Tahniah! {targetAnimal.name}
                    </p>
                    <p className="text-xs font-medium text-[#166534]">
                      Ejaan adik sangat tepat!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 font-display text-base font-bold text-white shadow-[0_3px_0_#0F5129] hover:-translate-y-0.5"
                >
                  <span>
                    {questionIndex + 1 < LEVEL_2_QUESTIONS.length ? 'Soalan Seterusnya' : 'Tamat Level 2'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : wrongState ? (
              <p className="text-sm font-bold text-[#DC2626]">
                Ada huruf yang belum tepat. Tekan huruf di petak merah untuk keluarkan dan cuba huruf lain!
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
