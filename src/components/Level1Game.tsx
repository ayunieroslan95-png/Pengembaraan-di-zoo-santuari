import { useEffect, useState } from 'react';
import { Volume2, CheckCircle2, ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { ANIMAL_MAP, AnimalId, LEVEL_1_QUESTIONS } from '../data/animals';
import { soundEngine } from '../utils/soundEngine';
import { AnimalImage } from './AnimalImage';

interface Level1GameProps {
  onBackToMap: () => void;
  onCompleteLevel: (stars: number) => void;
  onGoToNextLevel: () => void;
}

export function Level1Game({
  onBackToMap,
  onCompleteLevel,
  onGoToNextLevel,
}: Level1GameProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<AnimalId | null>(null);
  const [wrongChoice, setWrongChoice] = useState<AnimalId | null>(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQuestion = LEVEL_1_QUESTIONS[questionIndex];
  const targetAnimal = ANIMAL_MAP[currentQuestion.animalId];
  const isAnsweredCorrect = selectedChoice === currentQuestion.animalId;

  const triggerAnimalSound = () => {
    setIsPlayingSound(true);
    soundEngine.playAnimalSound(currentQuestion.animalId, false);
    setTimeout(() => setIsPlayingSound(false), 950);
  };

  useEffect(() => {
    if (!finished) {
      const timer = setTimeout(() => {
        triggerAnimalSound();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [questionIndex, finished]);

  const handleSelectChoice = (choiceId: AnimalId) => {
    if (isAnsweredCorrect) return;

    if (choiceId === currentQuestion.animalId) {
      setSelectedChoice(choiceId);
      setWrongChoice(null);
      if (!hadWrongAttempt) {
        setFirstTryCorrectCount((prev) => prev + 1);
      }
      soundEngine.playCorrect();
      setTimeout(() => {
        soundEngine.speakWord(targetAnimal.name);
      }, 280);
    } else {
      setWrongChoice(choiceId);
      setHadWrongAttempt(true);
      soundEngine.playWrong();
    }
  };

  const handleNext = () => {
    soundEngine.playTap();
    if (questionIndex + 1 < LEVEL_1_QUESTIONS.length) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedChoice(null);
      setWrongChoice(null);
      setHadWrongAttempt(false);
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
          <p className="mt-4 text-sm font-bold text-[#15803D]">Level 1 Selesai</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#1F2A1E]">
            Syabas! Adik Berjaya Meneka Semua Bunyi Haiwan
          </h1>
          <p className="mt-3 text-base text-[#4B5848]">
            Adik berjaya menjawab kesemua 5 soalan tentang Rusa, Harimau, Kuda, Badak dan Buaya. Bintang diperoleh: <strong className="tabular-nums">{earnedStars} / 5</strong>.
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
              <span>Terus ke Level 2</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Level Header */}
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
          <span>Level 1: Dengar & Teka</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Soalan {questionIndex + 1} / {LEVEL_1_QUESTIONS.length}</span>
        </div>
      </div>

      {/* Progress Segments */}
      <div className="mb-6 grid grid-cols-5 gap-2" aria-label="Kemajuan soalan">
        {LEVEL_1_QUESTIONS.map((q, idx) => (
          <div
            key={q.animalId}
            className={`h-2.5 rounded-full transition-colors ${
              idx < questionIndex
                ? 'bg-[#15803D]'
                : idx === questionIndex
                  ? isAnsweredCorrect
                    ? 'bg-[#15803D]'
                    : 'bg-[#D97706]'
                  : 'bg-[#E4DEC9]'
            }`}
          />
        ))}
      </div>

      {/* Main Question Card */}
      <section className="rounded-3xl border-2 border-[#E4DEC9] bg-white p-5 shadow-[0_6px_0_#E4DEC9] sm:p-8">
        <div className="grid items-center gap-8 md:grid-cols-12">
          {/* Animal Visual & Sound Control */}
          <div className="flex flex-col items-center md:col-span-6">
            <div className="w-full max-w-[300px] overflow-hidden rounded-2xl border-2 border-[#ECE7D5]">
              <AnimalImage
                src={targetAnimal.image}
                alt="Gambar haiwan untuk diteka"
                className="aspect-square w-full object-cover"
                fallbackLabel="Haiwan Zoo"
                fallbackBg={targetAnimal.bgTint}
              />
            </div>

            <button
              type="button"
              onClick={triggerAnimalSound}
              className={`mt-4 inline-flex items-center gap-2.5 rounded-2xl border-2 px-5 py-3 font-display text-base font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0 ${
                isPlayingSound
                  ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[#15803D] bg-[#EEF6E7] text-[#15803D]'
              }`}
            >
              <Volume2 className="h-5 w-5" />
              <span>
                {isPlayingSound ? `Bunyi: "${targetAnimal.soundText}"` : 'Dengar Bunyi Haiwan'}
              </span>
            </button>
          </div>

          {/* 3 Choices */}
          <div className="flex flex-col justify-center md:col-span-6">
            <h1 className="font-display text-2xl font-extrabold text-[#1F2A1E] sm:text-3xl text-balance">
              Apakah nama haiwan ini?
            </h1>
            <p className="mt-1 text-sm font-medium text-[#5C6959]">
              Pilih satu jawapan perkataan yang betul di bawah.
            </p>

            <div className="mt-5 flex flex-col gap-3.5">
              {currentQuestion.choices.map((choiceId) => {
                const choiceInfo = ANIMAL_MAP[choiceId];
                const isCorrectTile = isAnsweredCorrect && choiceId === currentQuestion.animalId;
                const isWrongTile = wrongChoice === choiceId;

                return (
                  <button
                    key={choiceId}
                    type="button"
                    disabled={isAnsweredCorrect}
                    onClick={() => handleSelectChoice(choiceId)}
                    className={`flex min-h-[60px] items-center justify-between rounded-2xl border-2 px-6 py-3.5 font-display text-2xl font-extrabold tracking-wider transition-transform ${
                      isCorrectTile
                        ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D] shadow-[0_4px_0_#15803D]'
                        : isWrongTile
                          ? 'animate-soft-shake border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#D7CFBA] bg-[#FBF9F2] text-[#1F2A1E] shadow-[0_4px_0_#D7CFBA] hover:-translate-y-0.5 hover:border-[#15803D] hover:bg-white active:translate-y-0'
                    }`}
                  >
                    <span>{choiceInfo.name}</span>
                    {isCorrectTile && <CheckCircle2 className="h-7 w-7 text-[#15803D]" />}
                    {isWrongTile && <span className="text-sm font-sans font-bold">Cuba lagi</span>}
                  </button>
                );
              })}
            </div>

            {/* Feedback & Next CTA */}
            <div className="mt-6 min-h-[68px]">
              {isAnsweredCorrect ? (
                <div className="animate-pop-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-4">
                  <div>
                    <p className="font-display text-lg font-extrabold text-[#15803D]">
                      Betul! Ini ialah {targetAnimal.name}.
                    </p>
                    <p className="text-xs font-medium text-[#166534]">{targetAnimal.fact}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 font-display text-base font-bold text-white shadow-[0_3px_0_#0F5129] hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <span>
                      {questionIndex + 1 < LEVEL_1_QUESTIONS.length ? 'Soalan Seterusnya' : 'Tamat Level 1'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : wrongChoice ? (
                <p className="text-sm font-semibold text-[#B45309]">
                  Belum tepat. Cuba dengar bunyi haiwan sekali lagi dan pilih jawapan lain!
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
