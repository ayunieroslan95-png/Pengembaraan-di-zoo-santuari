import { useCallback, useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  KeyRound,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Search,
  Home,
  Target,
  Award,
  Map as MapIcon,
} from 'lucide-react';
import { ZooCanvas, ZooSceneMode } from './three/ZooCanvas';
import { WelcomeHeroSlide } from './components/WelcomeHeroSlide';
import { StorySlideVisual } from './components/StorySlideVisual';
import { WindingMapOverlay } from './components/WindingMapOverlay';
import { Level1LettersGame } from './components/Level1LettersGame';
import { Level2CompleteNameGame } from './components/Level2CompleteNameGame';
import { Level3SpellingGame } from './components/Level3SpellingGame';
import { ZooFinaleSequence } from './components/ZooFinaleSequence';
import { ZooAnimalBookOverlay } from './components/ZooAnimalBookOverlay';
import { MenuHubSlide, MissionSlide, ManualSlide } from './components/MenuHubSlide';
import { soundEngine, personalizeZookeeperText } from './utils/soundEngine';

type AppScreen = ZooSceneMode | 'MENU' | 'MISSION' | 'MANUAL';

const ZOOKEEPER_DIALOGUES = [
  'Alamak! Kunci keluar zoo saya hilang lah! Jom tolong saya cari sama-sama ya!',
  'Aduh, macam mana saya nak buka pintu keluar zoo ni nanti?',
  'Boleh tak tolong saya carikan kunci tu? Kesian pengunjung tak boleh balik.',
  'Rasanya kunci tu mungkin tertinggal kat kawasan haiwan kut...',
  'Jom kita pergi cari sama-sama! Kita teroka tiga kawasan zoo ni untuk jumpa balik kunci tu!',
];

interface ZoneInfo {
  mode: 'ZONE_1' | 'ZONE_2' | 'ZONE_3';
  spotId: string;
  label: string;
  shortLabel: string;
  color: string;
  hint: string;
  clueFoundText: string;
  wordQuestion: {
    prompt: string;
    choices: string[];
    answer: string;
  };
}

const ZONES: ZoneInfo[] = [
  {
    mode: 'ZONE_1',
    spotId: 'spot_carrot',
    label: 'ZON KUDA, RUSA & ARNAB',
    shortLabel: 'Kuda, Rusa & Arnab',
    color: '#15803D',
    hint: 'Tekan penanda berkilau dekat bakul lobak merah arnab!',
    clueFoundText: 'Wah! Kita jumpa petunjuk pertama — sehelai reben emas berhampiran arnab & kuda!',
    wordQuestion: {
      prompt: 'Haiwan manakah yang suka melompat dan makan lobak merah?',
      choices: ['ARNAB', 'HARIMAU', 'GAJAH'],
      answer: 'ARNAB',
    },
  },
  {
    mode: 'ZONE_2',
    spotId: 'spot_pool',
    label: 'ZON GAJAH',
    shortLabel: 'Zon Gajah',
    color: '#0284C7',
    hint: 'Tekan penanda berkilau di tepi kolam air gajah!',
    clueFoundText: 'Hebat! Gajah nampak kilauan emas menghala ke Batu Besar Harimau!',
    wordQuestion: {
      prompt: 'Haiwan manakah yang mempunyai belalai panjang dan suka bermain air?',
      choices: ['RUSA', 'GAJAH', 'KUDA'],
      answer: 'GAJAH',
    },
  },
  {
    mode: 'ZONE_3',
    spotId: 'spot_rock',
    label: 'ZON HARIMAU',
    shortLabel: 'Zon Harimau',
    color: '#D97706',
    hint: 'Tekan penanda berkilau dekat batu besar harimau!',
    clueFoundText: 'HORE! Kita sudah jumpa KUNCI EMAS PINTU KELUAR ZOO!',
    wordQuestion: {
      prompt: 'Haiwan berbelang oren dan hitam yang berehat di atas batu ialah...',
      choices: ['KUDA', 'ARNAB', 'HARIMAU'],
      answer: 'HARIMAU',
    },
  },
];

export default function App() {
  const [mode, setMode] = useState<AppScreen>('INTRO');
  const [muted, setMuted] = useState(false);
  const [dialogueStep, setDialogueStep] = useState(0);
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [playerName, setPlayerName] = useState(() => soundEngine.getPlayerName());

  const handleChangePlayerName = useCallback((name: string) => {
    setPlayerName(name);
    soundEngine.setPlayerName(name);
  }, []);

  // Interactive discovery state across the 3 zones
  const [foundSpots, setFoundSpots] = useState<Record<string, boolean>>({});
  const [clearedZones, setClearedZones] = useState<Record<string, boolean>>({});
  const [activeQuizZone, setActiveQuizZone] = useState<ZoneInfo | null>(null);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [isBookOpen, setIsBookOpen] = useState(false);

  const showToast = useCallback((text: string) => {
    setToastText(text);
    window.setTimeout(() => {
      setToastText((prev) => (prev === text ? null : prev));
    }, 3200);
  }, []);

  // Auto-speak Zookeeper line when Slide 2 advances
  useEffect(() => {
    if (mode === 'STORY') {
      const line = ZOOKEEPER_DIALOGUES[dialogueStep];
      if (line) {
        soundEngine.speakZookeeper(line);
      }
    }
  }, [mode, dialogueStep]);

  // Automatically switch between "Pada Zaman Dahulu" folk theme (story/menu/map)
  // and bouncy playful xylophone/marimba kids adventure music while answering Levels 1-3
  useEffect(() => {
    const isQuizLevel = mode === 'ZONE_1' || mode === 'ZONE_2' || mode === 'ZONE_3';
    soundEngine.setMusicMood(isQuizLevel ? 'play' : 'story');
  }, [mode]);

  // Unlock and sustain background music across the entire game
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('click', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      soundEngine.stopAmbientMusic();
    };
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleStartGame = () => {
    soundEngine.startAmbientMusic();
    soundEngine.playGateOpen();
    setDialogueStep(0);
    setMode('STORY');
  };

  const handleOpenMenu = () => {
    soundEngine.playTap();
    setMode('MENU');
  };

  const handleOpenMap = () => {
    soundEngine.playTap();
    setActiveQuizZone(null);
    setWrongChoice(null);
    setMode('MAP');
    showToast('Pilih Level 1 di peta bengkang-bengkok untuk mula mencari kunci!');
  };

  const handlePrevDialogue = () => {
    soundEngine.playTap();
    setDialogueStep((prev) => Math.max(0, prev - 1));
  };

  const handleNextDialogue = () => {
    soundEngine.playTap();
    if (dialogueStep < ZOOKEEPER_DIALOGUES.length - 1) {
      setDialogueStep((prev) => prev + 1);
    } else {
      handleOpenMenu();
    }
  };

  const handleEntityClick = useCallback(
    (id: string, label: string, isSearchSpot: boolean) => {
      soundEngine.startAmbientMusic();
      if (isSearchSpot) {
        const zone = ZONES.find((z) => z.spotId === id);
        if (zone && !foundSpots[id]) {
          soundEngine.playCorrect();
          setFoundSpots((prev) => ({ ...prev, [id]: true }));
          setActiveQuizZone(zone);
          setWrongChoice(null);
          soundEngine.speakWord(zone.clueFoundText);
        }
        return;
      }

      if (id === 'zookeeper') {
        soundEngine.playTap();
        const line = ZOOKEEPER_DIALOGUES[dialogueStep] || ZOOKEEPER_DIALOGUES[0];
        soundEngine.speakZookeeper(line);
        showToast(`Penjaga Zoo: "${personalizeZookeeperText(line, playerName)}"`);
        return;
      }

      // Clicking any 3D animal speaks standard Bahasa Melayu FIRST, then plays real sound!
      soundEngine.speakThenPlayAnimal(`Hai, saya ialah ${label.toLowerCase()}.`, id);
      showToast(`Hai! Ini ialah ${label.toUpperCase()}!`);
    },
    [dialogueStep, foundSpots, showToast]
  );

  const handleAnswerQuiz = (zone: ZoneInfo, choice: string) => {
    if (choice === zone.wordQuestion.answer) {
      soundEngine.playCorrect();
      soundEngine.speakWord(`Betul! ${choice}!`);
      setWrongChoice(null);
      setClearedZones((prev) => {
        const next = { ...prev, [zone.mode]: true };
        const allDone = next.ZONE_1 && next.ZONE_2 && next.ZONE_3;
        setActiveQuizZone(null);
        if (allDone) {
          showToast('Tahniah! Semua 3 level selesai — Pintu Keluar Zoo kini dibuka!');
          setTimeout(() => {
            soundEngine.playFanfare();
            soundEngine.speakWord('Tahniah! Kunci emas zoo sudah ditemui! Pintu keluar sudah dibuka!');
            setMode('EXIT');
          }, 900);
        } else if (zone.mode === 'ZONE_1') {
          showToast('Syabas! Level 2 di peta kini dibuka!');
          setTimeout(() => setMode('MAP'), 950);
        } else if (zone.mode === 'ZONE_2') {
          showToast('Hebat sekali! Level 3 di peta kini dibuka!');
          setTimeout(() => setMode('MAP'), 950);
        } else {
          showToast('Bagus! Lengkapkan semua level di peta untuk buka pintu keluar!');
          setTimeout(() => setMode('MAP'), 950);
        }
        return next;
      });
    } else {
      soundEngine.playWrong();
      setWrongChoice(choice);
      soundEngine.speakWord('Cuba lagi ya!');
    }
  };

  const handleRestart = () => {
    soundEngine.playTap();
    setFoundSpots({});
    setClearedZones({});
    setActiveQuizZone(null);
    setWrongChoice(null);
    setDialogueStep(0);
    setIntroReplayKey((k) => k + 1);
    setMode('INTRO');
  };

  const currentZone = ZONES.find((z) => z.mode === mode);
  const completedCount = Object.values(clearedZones).filter(Boolean).length;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#9BD3F7] select-none">
      {/* Slide 1: Lush High-Visual Interactive Welcome Cover */}
      {mode === 'INTRO' && (
        <WelcomeHeroSlide
          replayKey={introReplayKey}
          playerName={playerName}
          onChangePlayerName={handleChangePlayerName}
          onStartGame={handleStartGame}
        />
      )}

      {/* Slide 2: High-Visual Handsome Zookeeper & Real Fenced Animals (Permasalahan: ALAMAK! KUNCI ZOO HILANG!) */}
      {mode === 'STORY' && (
        <StorySlideVisual
          dialogueStep={dialogueStep}
          dialogues={ZOOKEEPER_DIALOGUES}
          playerName={playerName}
          onPrevDialogue={handlePrevDialogue}
          onNextDialogue={handleNextDialogue}
          onOpenMenu={handleOpenMenu}
          onOpenMap={handleOpenMap}
        />
      )}

      {/* Slide 3: Historical Map Menu Hub (MANUAL | MISI | PETA) */}
      {mode === 'MENU' && (
        <MenuHubSlide
          playerName={playerName}
          onSelectManual={() => setMode('MANUAL')}
          onSelectMission={() => setMode('MISSION')}
          onSelectMap={handleOpenMap}
          onBackToIntro={() => {
            setDialogueStep(0);
            setMode('STORY');
          }}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Mission Brief Slide (from MISI button) */}
      {mode === 'MISSION' && (
        <MissionSlide
          playerName={playerName}
          onBackToMenu={() => setMode('MENU')}
          onStartStory={handleOpenMap}
          onOpenMap={handleOpenMap}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Manual Guide Slide (from MANUAL button) */}
      {mode === 'MANUAL' && (
        <ManualSlide
          playerName={playerName}
          onBackToMenu={() => setMode('MENU')}
          onOpenMission={() => setMode('MISSION')}
          onOpenMap={handleOpenMap}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Level 1: Interactive Realistic Letters & Animals Game (K, R, A, G, H) */}
      {mode === 'ZONE_1' && (
        <Level1LettersGame
          onBackToMap={() => setMode('MAP')}
          onCompleteLevel1={() => {
            setFoundSpots((prev) => ({ ...prev, spot_carrot: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_1: true }));
            setActiveQuizZone(null);
            setMode('MAP');
            showToast('Tahniah! Level 1 selesai — Level 2 di peta kini dibuka!');
          }}
          onAdvanceToLevel2={() => {
            setFoundSpots((prev) => ({ ...prev, spot_carrot: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_1: true }));
            setActiveQuizZone(null);
            setMode('ZONE_2');
            showToast('Level 2: Puzzle Haiwan!');
          }}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Level 2: Complete the Animal Name (KUDA, RUSA, ARNAB, GAJAH, HARIMAU) */}
      {mode === 'ZONE_2' && (
        <Level2CompleteNameGame
          onBackToMap={() => setMode('MAP')}
          onCompleteLevel2={() => {
            setFoundSpots((prev) => ({ ...prev, spot_pool: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_2: true }));
            setActiveQuizZone(null);
            setMode('MAP');
            showToast('Tahniah! Level 2 selesai — Level 3 di peta kini dibuka!');
          }}
          onAdvanceToLevel3={() => {
            setFoundSpots((prev) => ({ ...prev, spot_pool: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_2: true }));
            setActiveQuizZone(null);
            setMode('ZONE_3');
            showToast('Level 3: Kembara Teropong Zoo!');
          }}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Level 3: Cabaran Ejaan Penjelajah Zoo (RUSA, KUDA, ARNAB, GAJAH, HARIMAU) */}
      {mode === 'ZONE_3' && (
        <Level3SpellingGame
          onBackToMap={() => setMode('MAP')}
          onCompleteLevel3={() => {
            setFoundSpots((prev) => ({ ...prev, spot_rock: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_3: true }));
            setActiveQuizZone(null);
            setMode('MAP');
            showToast('Tahniah! Semua 3 level selesai — Pintu Keluar Zoo kini dibuka!');
          }}
          onOpenExit={() => {
            setFoundSpots((prev) => ({ ...prev, spot_rock: true }));
            setClearedZones((prev) => ({ ...prev, ZONE_3: true }));
            setActiveQuizZone(null);
            setMode('EXIT');
          }}
          onOpenBook={() => setIsBookOpen(true)}
        />
      )}

      {/* Full-Screen 3-Stage Finale: Key Found -> Animated Gate Unlock -> Waving Goodbye */}
      {mode === 'EXIT' && (
        <ZooFinaleSequence
          onRestart={handleRestart}
          onOpenMap={() => {
            soundEngine.playTap();
            setMode('MAP');
          }}
        />
      )}

      {/* Top Minimal Corner HUD */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {mode !== 'INTRO' &&
            mode !== 'MENU' &&
            mode !== 'MISSION' &&
            mode !== 'MANUAL' &&
            mode !== 'MAP' &&
            mode !== 'ZONE_1' &&
            mode !== 'ZONE_2' &&
            mode !== 'ZONE_3' &&
            mode !== 'EXIT' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setMode('MENU');
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-white/80 bg-[#15803D]/92 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg hover:bg-[#166534] sm:text-sm"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Menu Utama</span>
              </button>
            )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Hidupkan bunyi' : 'Senyapkan bunyi'}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/80 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-[#1F2A1E] shadow-lg hover:bg-[#F3EFE2] sm:text-sm"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#B45309]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#15803D]" />
            )}
            <span className="hidden sm:inline">{muted ? 'Senyap' : 'Muzik & Suara'}</span>
          </button>
        </div>
      </div>

      {/* Transient Feedback Toast */}
      {toastText && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-30 -translate-x-1/2 px-4">
          <div className="animate-pop-in rounded-2xl border-2 border-[#FDE68A] bg-[#1F2A1E]/92 px-5 py-2.5 text-center font-display text-base font-extrabold text-white shadow-xl sm:text-lg">
            {toastText}
          </div>
        </div>
      )}

      {/* Slide 1 overlay is rendered inside WelcomeHeroSlide */}
      {/* Slide 2 overlay is rendered inside StorySlideVisual */}

      {/* =================================================================
          SLIDE 3: PETA BENGKANG-BENGKOK (LEVEL 1 -> 2 -> 3 -> PINTU KELUAR ZOO)
          ================================================================= */}
      {mode === 'MAP' && (
        <WindingMapOverlay
          clearedZones={clearedZones}
          onBackToStory={() => {
            setDialogueStep(0);
            setMode('STORY');
          }}
          onOpenMenu={handleOpenMenu}
          onOpenBook={() => setIsBookOpen(true)}
          onSelectMode={(target) => {
            setActiveQuizZone(null);
            setWrongChoice(null);
            setMode(target);
            if (target === 'ZONE_1') {
              showToast('Level 1: Beri Makan Haiwan!');
            } else if (target === 'ZONE_2') {
              showToast('Level 2: Puzzle Haiwan!');
            } else if (target === 'ZONE_3') {
              showToast('Level 3: Kembara Teropong Zoo!');
            }
          }}
        />
      )}

      {/* Shared Illustrated 10-Animal Gallery Overlay ("INILAH HAIWAN-HAIWAN YANG ADA DI ZOO KAMI!") */}
      {isBookOpen && (
        <ZooAnimalBookOverlay
          onClose={() => setIsBookOpen(false)}
          closeLabel={mode === 'MAP' ? 'KEMBALI KE PETA' : 'KEMBALI'}
        />
      )}

      {/* Legacy Zone 3 dock replaced by Level3SpellingGame above */}

      {/* Legacy Exit celebration card replaced by ZooFinaleSequence above */}
    </div>
  );
}
