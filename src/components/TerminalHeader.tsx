import { RecoverySuggestion } from '../utils/recovery';

interface TerminalHeaderProps {
  requestedDosPath: string;
  suggestion: RecoverySuggestion;
  onRecoverSuggested: () => void;
  onNavigateWebsite: (path: string) => void;
  onInspectSurvived: () => void;
  onPlayRandomGame: () => void;
  onGoHome: () => void;
}

export function TerminalHeader({
  requestedDosPath,
  suggestion,
  onRecoverSuggested,
  onNavigateWebsite,
  onInspectSurvived,
  onPlayRandomGame,
  onGoHome,
}: TerminalHeaderProps) {
  return (
    <section
      aria-label="Requested page error report"
      className="border border-[#252e3d] bg-[#131822] p-5 sm:p-7"
    >
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm text-[#b7c2d0]">
            <span className="font-bold text-[#ffd447]">C:\SYSTEM\RECOVERY&gt;</span>
            <span>VERIFY_LINK --STATUS</span>
            <span className="block-cursor" aria-hidden="true" />
          </div>

          <div className="border border-[#ff7b72]/60 bg-[#240f13] px-4 py-3">
            <h1 className="font-display text-xl sm:text-3xl leading-tight font-bold tracking-tight text-[#ff7b72]">
              Error Occurred: 404 — Page Not Found
            </h1>
          </div>

          <div className="space-y-1.5">
            <p className="font-display text-lg sm:text-xl font-bold text-[#f7f4e8]">
              That page does not exist, but the rest of the website survived.
            </p>
            <p className="text-sm text-[#b7c2d0] leading-relaxed max-w-2xl">
              You visited a missing address (
              <span className="font-mono text-[#ffd447] break-all">
                {requestedDosPath}
              </span>
              ). Return to a working page, inspect surviving files below, or
              stay and play a random game.
            </p>
          </div>

          <p className="font-mono text-xs sm:text-sm text-[#b7c2d0]">
            <span className="font-semibold text-[#ff7b72]">HTTP 404 Not Found</span>
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-[#7ef29d]">
              Surviving Site Volumes Intact
            </span>
          </p>
        </div>

        <div
          aria-live="polite"
          className="border border-[#252e3d] bg-[#0b0e14] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#252e3d] pb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#ffd447]">
              Suggested Next Step
            </span>
            <span className="font-mono text-xs text-[#78f0ff]">404 Recovery</span>
          </div>

          <div>
            <p className="text-xs text-[#b7c2d0]">Destination Match</p>
            <p
              className={`mt-1 font-mono text-base font-bold ${
                suggestion.matched ? 'text-[#7ef29d]' : 'text-[#ffd447]'
              }`}
            >
              {suggestion.label}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#b7c2d0] leading-relaxed">
              {suggestion.reason}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {suggestion.matched && suggestion.websiteRoute ? (
              <button
                type="button"
                onClick={() => onNavigateWebsite(suggestion.websiteRoute!)}
                className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2 text-xs sm:text-sm font-bold text-[#0b0e14] transition-colors hover:bg-[#78f0ff] hover:border-[#78f0ff]"
              >
                {suggestion.websiteLabel ?? 'Open Matched Page'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2 text-xs sm:text-sm font-bold text-[#0b0e14] transition-colors hover:bg-[#78f0ff] hover:border-[#78f0ff]"
              >
                Return to Website Home (/)
              </button>
            )}

            {suggestion.matched && (
              <button
                type="button"
                onClick={onRecoverSuggested}
                className="min-h-[44px] border border-[#7ef29d] bg-[#131822] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#7ef29d] transition-colors hover:bg-[#7ef29d] hover:text-[#0b0e14]"
              >
                {suggestion.actionLabel}
              </button>
            )}

            <button
              type="button"
              onClick={onInspectSurvived}
              className="min-h-[44px] border border-[#252e3d] bg-[#131822] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f7f4e8] transition-colors hover:border-[#78f0ff] hover:text-[#78f0ff]"
            >
              Inspect What Survived
            </button>

            <button
              type="button"
              onClick={onPlayRandomGame}
              className="min-h-[44px] border border-[#78f0ff] bg-[#131822] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#78f0ff] transition-colors hover:bg-[#78f0ff] hover:text-[#0b0e14]"
            >
              Play Random Game
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
