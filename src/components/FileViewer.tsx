import { useEffect, useRef } from 'react';
import { VirtualFile } from '../data/filesystem';

interface FileViewerProps {
  file: VirtualFile;
  secretUnlocked: boolean;
  onUnlockSecret: () => void;
  onClose: () => void;
  onGoHome: () => void;
}

export function FileViewer({
  file,
  secretUnlocked,
  onUnlockSecret,
  onClose,
  onGoHome,
}: FileViewerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, [file.path]);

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
        aria-labelledby="file-viewer-title"
        className="w-full max-w-3xl border-2 border-[#ffd447] bg-[#141922] shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2e394a] bg-[#0b0e14] px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-[#b7c2d0]">
              READ-ONLY FILE VIEWER · {file.sizeBytes.toLocaleString('en-US')} BYTES ·{' '}
              {file.modified}
            </p>
            <h2
              id="file-viewer-title"
              className="mt-0.5 text-sm sm:text-base font-bold text-[#ffd447] break-all"
            >
              {file.path}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="min-h-[44px] border border-[#ffd447] bg-[#141922] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#ffd447] transition-colors hover:bg-[#ffd447] hover:text-[#0b0e14] whitespace-nowrap shrink-0"
          >
            CLOSE [ESC]
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 bg-[#0b0e14] text-[#f7f4e8]">
          <p className="mb-4 border-b border-[#2e394a]/60 pb-3 text-xs sm:text-sm text-[#7ef29d]">
            SUMMARY: {file.summary}
          </p>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs sm:text-sm leading-relaxed text-[#f7f4e8]">
            {file.content}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2e394a] bg-[#141922] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {file.secretClue && !secretUnlocked && (
              <button
                type="button"
                onClick={onUnlockSecret}
                className="min-h-[44px] border border-[#7ef29d] bg-[#0b0e14] px-3.5 py-2 text-xs font-semibold text-[#7ef29d] transition-colors hover:bg-[#7ef29d] hover:text-[#0b0e14]"
              >
                PROBE SECTOR 00 (VAULT_02)
              </button>
            )}
            {file.path.startsWith('C:\\WEBSITE\\HOME') && (
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-3.5 py-2 text-xs font-bold text-[#0b0e14] transition-colors hover:bg-[#78f0ff] hover:border-[#78f0ff]"
              >
                LAUNCH WORKING HOMEPAGE (/)
              </button>
            )}
          </div>
          <span className="text-xs text-[#b7c2d0]">Press ESC to return to directory</span>
        </div>
      </div>
    </div>
  );
}
