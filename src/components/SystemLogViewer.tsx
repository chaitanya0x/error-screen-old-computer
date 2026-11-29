import { useEffect, useRef } from 'react';
import { SystemLogEntry } from '../utils/recovery';

interface SystemLogViewerProps {
  entries: SystemLogEntry[];
  onClose: () => void;
}

export function SystemLogViewer({ entries, onClose }: SystemLogViewerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0e14]/85 p-3 sm:p-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="system-log-title"
        className="w-full max-w-2xl border-2 border-[#ffd447] bg-[#141922] shadow-2xl flex flex-col max-h-[88vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2e394a] bg-[#0b0e14] px-4 py-3">
          <div>
            <p className="text-xs text-[#78f0ff]">DIAGNOSTIC EVENT BUFFER</p>
            <h2
              id="system-log-title"
              className="text-sm sm:text-base font-bold text-[#ffd447]"
            >
              SYSTEM RECOVERY LOG
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="min-h-[44px] border border-[#ffd447] bg-[#141922] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#ffd447] transition-colors hover:bg-[#ffd447] hover:text-[#0b0e14] whitespace-nowrap"
          >
            CLOSE [ESC]
          </button>
        </div>

        <div className="overflow-y-auto bg-[#0b0e14] p-4 sm:p-6 space-y-2 tabular-nums">
          {entries.map((entry, idx) => {
            const levelColor =
              entry.level === 'ERROR'
                ? 'text-[#ff7b72]'
                : entry.level === 'WARN'
                ? 'text-[#ffd447]'
                : entry.level === 'OK'
                ? 'text-[#7ef29d]'
                : 'text-[#78f0ff]';

            return (
              <div
                key={`${entry.timestamp}-${idx}`}
                className="flex flex-wrap sm:flex-nowrap items-baseline gap-x-3 gap-y-1 border-b border-[#2e394a]/40 pb-2 text-xs sm:text-sm"
              >
                <span className="text-[#b7c2d0] shrink-0">[{entry.timestamp}]</span>
                <span className={`font-bold shrink-0 w-14 ${levelColor}`}>
                  {entry.level}
                </span>
                <span className="text-[#f7f4e8] break-all">{entry.message}</span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-[#2e394a] bg-[#141922] px-4 py-3 flex items-center justify-between text-xs text-[#b7c2d0]">
          <span>{entries.length} logged machine events</span>
          <span>Press ESC to close</span>
        </div>
      </div>
    </div>
  );
}
