import { useEffect, useState } from 'react';

interface BootStep {
  label: string;
  dots: string;
  status: 'OK' | 'FAILED';
  delayMs: number;
}

const BOOT_STEPS: BootStep[] = [
  { label: 'Initializing hardware', dots: '........', status: 'OK', delayMs: 250 },
  { label: 'Loading directory table', dots: '......', status: 'OK', delayMs: 580 },
  { label: 'Checking system files', dots: '........', status: 'OK', delayMs: 920 },
  { label: 'Locating requested file', dots: '......', status: 'FAILED', delayMs: 1260 },
];

interface BootSequenceProps {
  requestedDosPath: string;
  reducedMotion: boolean;
  onComplete: () => void;
}

export function BootSequence({
  requestedDosPath,
  reducedMotion,
  onComplete,
}: BootSequenceProps) {
  const [visibleCount, setVisibleCount] = useState<number>(
    reducedMotion ? BOOT_STEPS.length : 1
  );
  const [showSummary, setShowSummary] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const timers: number[] = [];

    BOOT_STEPS.forEach((step, index) => {
      const t = window.setTimeout(() => {
        setVisibleCount(index + 1);
      }, step.delayMs);
      timers.push(t);
    });

    const summaryTimer = window.setTimeout(() => {
      setShowSummary(true);
    }, 1450);
    timers.push(summaryTimer);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 1850);
    timers.push(completeTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion, onComplete]);

  return (
    <section
      aria-label="System boot sequence"
      className="mx-auto max-w-[960px] border border-[#252e3d] bg-[#131822] flex min-h-[480px] flex-col justify-between p-5 sm:p-8 font-mono"
    >
      <div>
        <div className="mb-6 border-b border-[#2e394a] pb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-widest text-[#78f0ff]">
              HAX.BABY 404 HACKATHON — TRANSMISSION #002
            </p>
            <h1 className="font-display mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#ffd447]">
              INSERT DISK 404
            </h1>
            <p className="text-sm text-[#f7f4e8]">Checking website index and surviving volumes</p>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[44px] border border-[#ffd447] bg-[#0b0e14] px-4 py-2 text-sm font-semibold text-[#ffd447] transition-colors hover:bg-[#ffd447] hover:text-[#0b0e14] whitespace-nowrap shrink-0"
          >
            Skip Check [ESC]
          </button>
        </div>

        <div
          className="space-y-2.5 text-sm sm:text-base tabular-nums"
          aria-live="polite"
        >
          <p className="text-[#b7c2d0]">
            TARGET: <span className="text-[#f7f4e8] break-all">{requestedDosPath}</span>
          </p>

          <div className="mt-4 space-y-2 border border-[#2e394a] bg-[#0b0e14] p-4">
            {BOOT_STEPS.slice(0, visibleCount).map((step) => (
              <div
                key={step.label}
                className="flex items-center justify-between gap-2 font-mono"
              >
                <span className="text-[#f7f4e8]">
                  {step.label}
                  <span className="text-[#2e394a] hidden sm:inline">
                    {step.dots}
                  </span>
                </span>
                <span
                  className={
                    step.status === 'OK'
                      ? 'font-bold text-[#7ef29d]'
                      : 'font-bold text-[#ff7b72]'
                  }
                >
                  [{step.status}]
                </span>
              </div>
            ))}
          </div>

          {showSummary && (
            <div className="mt-6 border border-[#ff7b72]/70 bg-[#240f13] p-4 space-y-1.5">
              <p className="text-base font-bold text-[#ff7b72]">
                ERROR 404 — REQUESTED PAGE NOT FOUND.
              </p>
              <p className="text-sm text-[#7ef29d]">
                REMAINING WEBSITE VOLUMES INTACT — LOADING RECOVERY VIEW
                <span className="ml-2 block-cursor" aria-hidden="true" />
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#2e394a]/80 pt-4 text-xs text-[#b7c2d0]">
        <span>One file is missing. The rest of the website survived.</span>
        <span>Press ESC or click Skip Check to open recovery view immediately</span>
      </div>
    </section>
  );
}
