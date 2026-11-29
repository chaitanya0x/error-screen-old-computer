interface StatusBarProps {
  soundEnabled: boolean;
  secretClicks: number;
  secretUnlocked: boolean;
  onToggleSound: () => void;
  onLogoClick: () => void;
  onGoHome: () => void;
}

export function StatusBar({
  soundEnabled,
  secretClicks,
  secretUnlocked,
  onToggleSound,
  onLogoClick,
  onGoHome,
}: StatusBarProps) {
  return (
    <header className="border-b-2 border-[#2e394a] bg-[#141922] px-3 py-2 sm:px-5 sm:py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            onClick={onLogoClick}
            title="INSERT DISK 404 — Vintage Recovery System"
            aria-label={
              secretUnlocked
                ? 'INSERT DISK 404 (Sector 00 unlocked)'
                : `INSERT DISK 404 (${secretClicks}/5)`
            }
            className="flex items-center gap-2 border border-[#ffd447]/80 bg-[#0b0e14] px-2.5 py-1.5 text-left transition-colors hover:border-[#ffd447] min-h-[44px]"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-[#78f0ff]"
            >
              <rect
                x="1"
                y="1"
                width="14"
                height="14"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <rect x="4" y="1" width="8" height="5" fill="currentColor" />
              <rect x="4" y="9" width="8" height="6" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span className="text-xs sm:text-base font-bold tracking-wider text-[#ffd447] whitespace-nowrap">
              INSERT DISK 404
            </span>
          </button>

          <dl className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] sm:text-sm tabular-nums">
            <div className="flex items-center gap-1">
              <dt className="text-[#b7c2d0]">SYSTEM:</dt>
              <dd className="font-semibold text-[#7ef29d]">ONLINE</dd>
            </div>
            <div className="flex items-center gap-1">
              <dt className="text-[#b7c2d0]">ARCHIVE:</dt>
              <dd className="font-semibold text-[#78f0ff]">AVAILABLE</dd>
            </div>
            <div className="flex items-center gap-1">
              <dt className="text-[#b7c2d0]">ERROR:</dt>
              <dd className="font-semibold text-[#ff7b72]">404</dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute retro audio' : 'Unmute retro audio'}
            className="min-h-[44px] flex-1 sm:flex-initial border border-[#2e394a] bg-[#0b0e14] px-3 py-2 text-xs sm:text-sm font-medium text-[#f7f4e8] transition-colors hover:border-[#78f0ff] hover:text-[#78f0ff] whitespace-nowrap"
          >
            SOUND: {soundEnabled ? 'ON (MUTE)' : 'OFF (UNMUTE)'}
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Navigate to website homepage"
            className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2 text-xs sm:text-sm font-bold text-[#0b0e14] transition-colors hover:bg-[#78f0ff] hover:border-[#78f0ff] whitespace-nowrap shrink-0"
          >
            HOME [H]
          </button>
        </div>
      </div>
    </header>
  );
}
