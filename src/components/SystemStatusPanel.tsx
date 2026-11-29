import { RecoverySuggestion, SystemLogEntry } from '../utils/recovery';

interface SystemStatusPanelProps {
  suggestion: RecoverySuggestion;
  logEntries: SystemLogEntry[];
  secretUnlocked: boolean;
  onOpenHomeDirectory: () => void;
  onBrowseSurvivingFiles: () => void;
  onRecoverSuggested: () => void;
  onPlayRandomGame: () => void;
  onOpenSystemLog: () => void;
  onRestartRecovery: () => void;
}

export function SystemStatusPanel({
  suggestion,
  logEntries,
  secretUnlocked,
  onOpenHomeDirectory,
  onBrowseSurvivingFiles,
  onRecoverSuggested,
  onPlayRandomGame,
  onOpenSystemLog,
  onRestartRecovery,
}: SystemStatusPanelProps) {
  const previewLogs = logEntries.slice(-5);

  return (
    <aside
      aria-label="System recovery actions and telemetry"
      className="space-y-4"
    >
      <div className="border border-[#2e394a] bg-[#141922] p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#2e394a]/70 pb-2">
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-[#ffd447]">
            RECOVERY ACTIONS
          </h2>
          <span className="text-xs font-semibold text-[#7ef29d]">READY</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenHomeDirectory}
            className="min-h-[44px] w-full border border-[#ffd447] bg-[#0b0e14] px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#ffd447] transition-colors hover:bg-[#ffd447] hover:text-[#0b0e14]"
          >
            1. OPEN HOME DIRECTORY
          </button>

          <button
            type="button"
            onClick={onBrowseSurvivingFiles}
            className="min-h-[44px] w-full border border-[#2e394a] bg-[#0b0e14] px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#f7f4e8] transition-colors hover:border-[#ffd447] hover:bg-[#ffd447] hover:text-[#0b0e14]"
          >
            2. BROWSE SURVIVING FILES
          </button>

          <button
            type="button"
            onClick={onRecoverSuggested}
            className="min-h-[44px] w-full border border-[#7ef29d] bg-[#0b0e14] px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#7ef29d] transition-colors hover:bg-[#7ef29d] hover:text-[#0b0e14]"
          >
            3. RECOVER SUGGESTED DESTINATION
            <span className="block text-[11px] font-normal opacity-85 mt-0.5">
              Target: {suggestion.matched ? suggestion.label : 'HOME DIRECTORY'}
            </span>
          </button>

          <button
            type="button"
            onClick={onPlayRandomGame}
            className="min-h-[44px] w-full border border-[#78f0ff] bg-[#0b0e14] px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#78f0ff] transition-colors hover:bg-[#78f0ff] hover:text-[#0b0e14]"
          >
            4. PLAY A RANDOM GAME
            <span className="block text-[11px] font-normal opacity-85 mt-0.5">
              Stay &amp; play while you decide what to open
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenSystemLog}
            className="min-h-[44px] border border-[#2e394a] bg-[#0b0e14] px-3 py-2 text-xs font-medium text-[#ffd447] transition-colors hover:border-[#78f0ff] hover:text-[#78f0ff]"
          >
            SYSTEM LOG
          </button>
          <button
            type="button"
            onClick={onRestartRecovery}
            className="min-h-[44px] border border-[#2e394a] bg-[#0b0e14] px-3 py-2 text-xs font-medium text-[#b7c2d0] transition-colors hover:border-[#ffd447] hover:text-[#ffd447]"
          >
            REBOOT [R]
          </button>
        </div>
      </div>

      <div className="border border-[#2e394a] bg-[#0b0e14] p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#2e394a]/70 pb-2">
          <h2 className="text-xs font-bold tracking-wider text-[#78f0ff]">
            SYSTEM RECOVERY LOG
          </h2>
          <button
            type="button"
            onClick={onOpenSystemLog}
            className="text-xs underline text-[#ffd447] hover:text-[#7ef29d] min-h-[32px] px-1"
          >
            Expand
          </button>
        </div>

        <div className="space-y-1.5 text-xs tabular-nums">
          {previewLogs.map((entry, idx) => (
            <p key={`${entry.timestamp}-${idx}`} className="leading-snug break-words">
              <span className="text-[#b7c2d0]">[{entry.timestamp}]</span>{' '}
              <span
                className={
                  entry.level === 'ERROR'
                    ? 'text-[#ff7b72] font-semibold'
                    : entry.level === 'OK'
                    ? 'text-[#7ef29d]'
                    : 'text-[#f7f4e8]'
                }
              >
                {entry.message}
              </span>
            </p>
          ))}
        </div>
      </div>

      <div className="border border-[#2e394a] bg-[#141922] p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#2e394a]/70 pb-2">
          <h2 className="text-xs font-bold tracking-wider text-[#ffd447]">
            KEYBOARD CONTROLS
          </h2>
          <span className="text-xs text-[#78f0ff]">
            {secretUnlocked ? '5+1 VOLUMES' : '5 VOLUMES'}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">UP / DOWN</dt>
            <dd className="text-[#b7c2d0]">Select</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">ENTER</dt>
            <dd className="text-[#b7c2d0]">Open</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">BACKSPACE</dt>
            <dd className="text-[#b7c2d0]">Parent</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">ESC</dt>
            <dd className="text-[#b7c2d0]">Close</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">H</dt>
            <dd className="text-[#b7c2d0]">Home (/)</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#7ef29d] font-semibold">R</dt>
            <dd className="text-[#b7c2d0]">Restart</dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
