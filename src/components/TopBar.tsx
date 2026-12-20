import { Volume2, VolumeX } from 'lucide-react';

export type ScreenId = 'HOME' | 'STORY' | 'MAP' | 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'EXIT';

interface TopBarProps {
  currentScreen: ScreenId;
  unlockedLevel: number;
  completedLevels: Record<number, boolean>;
  muted: boolean;
  onToggleMute: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function TopBar({
  currentScreen,
  unlockedLevel,
  completedLevels,
  muted,
  onToggleMute,
  onNavigate,
}: TopBarProps) {
  const allCompleted = completedLevels[1] && completedLevels[2] && completedLevels[3];

  const navItems: { id: ScreenId; label: string; enabled: boolean }[] = [
    { id: 'STORY', label: 'Cerita', enabled: true },
    { id: 'MAP', label: 'Peta Zoo', enabled: true },
    { id: 'LEVEL_1', label: 'Misi 1', enabled: unlockedLevel >= 1 },
    { id: 'LEVEL_2', label: 'Misi 2', enabled: unlockedLevel >= 2 },
    { id: 'LEVEL_3', label: 'Misi 3', enabled: unlockedLevel >= 3 },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DEC9] bg-[#FBF9F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('HOME')}
          className="font-display text-lg font-extrabold tracking-tight text-[#15803D] whitespace-nowrap shrink-0 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D]"
        >
          Pengembaraan di Zoo
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!item.enabled}
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                  isActive
                    ? 'text-[#15803D] border-b-2 border-[#15803D]'
                    : item.enabled
                      ? 'text-[#4B5848] hover:text-[#1F2A1E]'
                      : 'text-[#A3A89E] cursor-not-allowed'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {allCompleted && (
            <button
              type="button"
              onClick={() => onNavigate('EXIT')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                currentScreen === 'EXIT'
                  ? 'text-[#B45309] border-b-2 border-[#B45309]'
                  : 'text-[#B45309] hover:text-[#92400E]'
              }`}
            >
              Pintu Keluar
            </button>
          )}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Hidupkan bunyi' : 'Senyapkan bunyi'}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D7CFBA] bg-white px-4 py-2 text-xs font-bold text-[#1F2A1E] shadow-xs transition-colors hover:bg-[#F3EFE2] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#B45309]" /> : <Volume2 className="h-4 w-4 text-[#15803D]" />}
            <span>{muted ? 'Bunyi: Senyap' : 'Bunyi: Hidup'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
