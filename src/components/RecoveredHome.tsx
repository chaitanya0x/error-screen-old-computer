interface RecoveredHomeProps {
  secretUnlocked: boolean;
  onNavigateBrokenRoute: (path: string) => void;
  onOpenRecoveryTerminal: () => void;
}

const TEST_ROUTES = [
  {
    path: '/deep/missing.html',
    title: 'Missing Deep Page',
    expected: 'NO EXACT MATCH FOUND -> HOME fallback',
  },
  {
    path: '/about-us',
    title: 'Broken About Link',
    expected: 'Suggests HOME / ABOUT',
  },
  {
    path: '/projects',
    title: 'Broken Projects Link',
    expected: 'Suggests ARCHIVE / PROJECTS',
  },
  {
    path: '/blog',
    title: 'Broken Blog Link',
    expected: 'Suggests ARCHIVE / JOURNAL',
  },
  {
    path: '/contact',
    title: 'Broken Contact Link',
    expected: 'Suggests HOME / CONTACT',
  },
  {
    path: '/random-file',
    title: 'Unknown Route',
    expected: 'NO EXACT MATCH FOUND.',
  },
];

export function RecoveredHome({
  secretUnlocked,
  onNavigateBrokenRoute,
  onOpenRecoveryTerminal,
}: RecoveredHomeProps) {
  return (
    <div className="p-4 sm:p-8 space-y-8">
      <div className="border-b border-[#2e394a] pb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs tracking-wider text-[#7ef29d]">
            HTTP 200 OK · ROOT VOLUME MOUNTED (/)
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#ffd447] phosphor-glow">
            INSERT DISK 404 — HOME
          </h1>
          <p className="text-sm sm:text-base text-[#b7c2d0] leading-relaxed">
            You have safely returned to the active website root. Classic 1997
            VGA recovery console—submitted for the haX.baby 404 Hackathon
            (Transmission #002).
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRecoveryTerminal}
          className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0b0e14] transition-colors hover:bg-[#78f0ff] hover:border-[#78f0ff] whitespace-nowrap"
        >
          LAUNCH 404 RECOVERY TERMINAL
        </button>
      </div>

      <section aria-label="Recovered site overview" className="grid gap-5 md:grid-cols-3">
        <div className="border border-[#2e394a] bg-[#141922] p-5 space-y-2">
          <p className="text-xs font-bold text-[#78f0ff]">01. HONEST RECOVERY</p>
          <h2 className="text-base font-bold text-[#ffd447]">
            One File Missing, System Intact
          </h2>
          <p className="text-xs sm:text-sm text-[#b7c2d0] leading-relaxed">
            When a URL fails, the machine explains what went missing, validates
            surviving volumes, and maps broken paths deterministically.
          </p>
        </div>

        <div className="border border-[#2e394a] bg-[#141922] p-5 space-y-2">
          <p className="text-xs font-bold text-[#78f0ff]">02. KEYBOARD &amp; TOUCH</p>
          <h2 className="text-base font-bold text-[#ffd447]">
            Full Accessibility Parity
          </h2>
          <p className="text-xs sm:text-sm text-[#b7c2d0] leading-relaxed">
            Navigate directory trees with Arrow keys, Enter, Backspace, and
            Escape, or tap any button cleanly on desktop and mobile screens.
          </p>
        </div>

        <div className="border border-[#2e394a] bg-[#141922] p-5 space-y-2">
          <p className="text-xs font-bold text-[#78f0ff]">03. SECTOR 00 STATUS</p>
          <h2 className="text-base font-bold text-[#ffd447]">
            {secretUnlocked ? 'VAULT_02 Discovered' : 'Hidden Partition Sealed'}
          </h2>
          <p className="text-xs sm:text-sm text-[#b7c2d0] leading-relaxed">
            {secretUnlocked
              ? 'You uncovered VAULT_02 during this session. Re-enter the terminal to inspect its records anytime.'
              : 'An unlisted directory remains hidden inside the 404 terminal for observant visitors.'}
          </p>
        </div>
      </section>

      <section aria-label="Test 404 recovery routes" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2e394a]/70 pb-2">
          <h2 className="text-sm sm:text-base font-bold text-[#ffd447]">
            TEST URL-AWARE 404 RECOVERY ROUTES
          </h2>
          <span className="text-xs text-[#b7c2d0]">
            Click any missing route to trigger the recovery terminal
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEST_ROUTES.map((route) => (
            <button
              key={route.path}
              type="button"
              onClick={() => onNavigateBrokenRoute(route.path)}
              className="min-h-[44px] border border-[#2e394a] bg-[#141922] p-4 text-left transition-colors hover:border-[#ffd447] hover:bg-[#0b0e14]"
            >
              <span className="block text-sm font-bold text-[#ffd447]">
                {route.path}
              </span>
              <span className="mt-1 block text-xs text-[#7ef29d]">
                {route.title}
              </span>
              <span className="mt-1 block text-xs text-[#b7c2d0]">
                {route.expected}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
