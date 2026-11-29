import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ROOT_PATH, VirtualFile } from './data/filesystem';
import {
  analyzeBrokenPath,
  buildSystemRecoveryLog,
  ExplorerEntry,
  formatRequestedDosPath,
  getDirectoryEntries,
  getFileRecord,
  getParentVirtualPath,
  getSurvivingInventory,
  resolveWebsiteRoute,
  SystemLogEntry,
} from './utils/recovery';
import { retroAudio } from './utils/sound';
import { BootSequence } from './components/BootSequence';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { WebsitePages } from './components/WebsitePages';
import { TerminalHeader } from './components/TerminalHeader';
import { DirectoryExplorer } from './components/DirectoryExplorer';
import { SystemStatusPanel } from './components/SystemStatusPanel';
import { FileViewer } from './components/FileViewer';
import { SystemLogViewer } from './components/SystemLogViewer';
import { RecoveryGame } from './components/RecoveryGame';
import { MiniGameId, pickRandomMiniGame } from './utils/games';

function formatCurrentTime(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  const websitePage = useMemo(() => resolveWebsiteRoute(pathname), [pathname]);
  const is404 = websitePage === null;

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [bootDone, setBootDone] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [currentDir, setCurrentDir] = useState<string>(ROOT_PATH);
  const [explorerViewMode, setExplorerViewMode] = useState<'directory' | 'tree'>('directory');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [openFile, setOpenFile] = useState<VirtualFile | null>(null);
  const [showSystemLog, setShowSystemLog] = useState<boolean>(false);
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [secretClicks, setSecretClicks] = useState<number>(0);
  const [secretUnlocked, setSecretUnlocked] = useState<boolean>(false);
  const [secretBannerVisible, setSecretBannerVisible] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const [sessionLogs, setSessionLogs] = useState<SystemLogEntry[]>([]);

  const keySequenceRef = useRef<string>('');

  const requestedDosPath = useMemo(
    () => formatRequestedDosPath(pathname),
    [pathname]
  );

  const suggestion = useMemo(() => analyzeBrokenPath(pathname), [pathname]);

  const entries = useMemo(
    () => getDirectoryEntries(currentDir, secretUnlocked),
    [currentDir, secretUnlocked]
  );

  const inventory = useMemo(
    () => getSurvivingInventory(secretUnlocked),
    [secretUnlocked]
  );

  const baseLogs = useMemo(
    () => buildSystemRecoveryLog(requestedDosPath, suggestion, secretUnlocked),
    [requestedDosPath, suggestion, secretUnlocked]
  );

  const combinedLogs = useMemo(
    () => [...baseLogs, ...sessionLogs],
    [baseLogs, sessionLogs]
  );

  const appendLog = useCallback(
    (level: SystemLogEntry['level'], message: string) => {
      setSessionLogs((prev) => [
        ...prev.slice(-24),
        { timestamp: formatCurrentTime(), level, message },
      ]);
    },
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setBootDone(true);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      setCurrentDir(ROOT_PATH);
      setSelectedIndex(0);
      setOpenFile(null);
      setShowSystemLog(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    setSelectedIndex((prev) => {
      if (entries.length === 0) return 0;
      return Math.min(prev, entries.length - 1);
    });
  }, [entries]);

  const unlockSecretVault = useCallback(
    (trigger: string) => {
      if (secretUnlocked) return;
      setSecretUnlocked(true);
      setSecretBannerVisible(true);
      retroAudio.play('unlock');
      appendLog('OK', `SECTOR 00 UNLOCKED VIA ${trigger}: VAULT_02 MOUNTED`);
      setAnnouncement('Hidden directory VAULT_02 unlocked in C:\\WEBSITE.');
    },
    [secretUnlocked, appendLog]
  );

  const handleNavigatePage = useCallback(
    (targetPath: string) => {
      const nextIsWebsite = resolveWebsiteRoute(targetPath) !== null;
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
      setOpenFile(null);
      setShowSystemLog(false);
      setActiveGame(null);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });

      if (nextIsWebsite) {
        retroAudio.play('home');
        setAnnouncement(`Navigated to ${targetPath}`);
      } else {
        retroAudio.play('open');
        setCurrentDir(ROOT_PATH);
        setSelectedIndex(0);
        setBootDone(reducedMotion);
        setSessionLogs([]);
        setAnnouncement(`404 recovery page opened for ${targetPath}.`);
      }
    },
    [reducedMotion]
  );

  const handleLogoClick = useCallback(() => {
    if (!is404) {
      handleNavigatePage('/');
      return;
    }

    retroAudio.play('tick');
    if (secretUnlocked) {
      setCurrentDir('C:\\WEBSITE\\VAULT_02');
      setSelectedIndex(0);
      setOpenFile(null);
      setBootDone(true);
      return;
    }

    setSecretClicks((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        unlockSecretVault('NAMEPLATE_5X');
        return 5;
      }
      return next;
    });
  }, [is404, handleNavigatePage, secretUnlocked, unlockSecretVault]);

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    retroAudio.setEnabled(next);
    appendLog('INFO', `AUDIO SUBSYSTEM ${next ? 'UNMUTED' : 'MUTED'} BY USER`);
    setAnnouncement(next ? 'Sound effects unmuted.' : 'Sound effects muted.');
  }, [soundEnabled, appendLog]);

  const handleGoHome = useCallback(() => {
    handleNavigatePage('/');
  }, [handleNavigatePage]);

  const handleOpenEntry = useCallback(
    (entry: ExplorerEntry) => {
      if (entry.kind === 'parent' || entry.kind === 'dir') {
        retroAudio.play('open');
        setCurrentDir(entry.path);
        setSelectedIndex(0);
        appendLog('INFO', `OPENED DIRECTORY: ${entry.path}`);
        setAnnouncement(`Opened directory ${entry.path}`);
        return;
      }

      const file = getFileRecord(entry.path, secretUnlocked, requestedDosPath);
      if (file) {
        retroAudio.play('open');
        setOpenFile(file);
        appendLog('INFO', `OPENED FILE: ${file.path}`);
        setAnnouncement(`Opened file ${file.name}`);
      } else {
        retroAudio.play('error');
      }
    },
    [secretUnlocked, requestedDosPath, appendLog]
  );

  const handleNavigateParent = useCallback(() => {
    const parent = getParentVirtualPath(currentDir);
    if (!parent) return;
    retroAudio.play('tick');
    setCurrentDir(parent);
    setSelectedIndex(0);
    appendLog('INFO', `RETURNED TO PARENT: ${parent}`);
    setAnnouncement(`Returned to ${parent}`);
  }, [currentDir, appendLog]);

  const handleOpenHomeDirectory = useCallback(() => {
    retroAudio.play('open');
    setOpenFile(null);
    setShowSystemLog(false);
    setExplorerViewMode('directory');
    setCurrentDir('C:\\WEBSITE\\HOME');
    setSelectedIndex(0);
    appendLog('INFO', 'RECOVERY ACTION: OPENED C:\\WEBSITE\\HOME');
    setAnnouncement('Opened HOME working directory.');
  }, [appendLog]);

  const handleBrowseSurvivingFiles = useCallback(() => {
    retroAudio.play('open');
    setOpenFile(null);
    setShowSystemLog(false);
    setExplorerViewMode('tree');
    appendLog('INFO', 'INSPECTING FULL SURVIVING DIRECTORY TREE');
    setAnnouncement('Showing full surviving directory tree.');
  }, [appendLog]);

  const handleOpenPath = useCallback(
    (kind: 'dir' | 'file', targetPath: string) => {
      if (kind === 'dir') {
        retroAudio.play('open');
        setExplorerViewMode('directory');
        setCurrentDir(targetPath);
        setSelectedIndex(0);
        appendLog('INFO', `OPENED DIRECTORY: ${targetPath}`);
        setAnnouncement(`Opened directory ${targetPath}`);
        return;
      }

      const file = getFileRecord(targetPath, secretUnlocked, requestedDosPath);
      if (file) {
        retroAudio.play('open');
        const parent = getParentVirtualPath(file.path);
        if (parent) {
          setCurrentDir(parent);
        }
        setOpenFile(file);
        appendLog('INFO', `OPENED FILE: ${file.path}`);
        setAnnouncement(`Opened file ${file.name}`);
      } else {
        retroAudio.play('error');
      }
    },
    [secretUnlocked, requestedDosPath, appendLog]
  );

  const handleRecoverSuggested = useCallback(() => {
    retroAudio.play('open');
    setShowSystemLog(false);
    setExplorerViewMode('directory');
    setCurrentDir(suggestion.targetDirectory);
    setSelectedIndex(0);

    if (suggestion.targetFile) {
      const file = getFileRecord(
        suggestion.targetFile,
        secretUnlocked,
        requestedDosPath
      );
      if (file) {
        setOpenFile(file);
        appendLog(
          'OK',
          `RECOVERED SUGGESTED DESTINATION: ${suggestion.targetFile}`
        );
        setAnnouncement(`Recovered ${suggestion.label}`);
        return;
      }
    }

    appendLog(
      'INFO',
      `OPENED SUGGESTED DIRECTORY: ${suggestion.targetDirectory}`
    );
    setAnnouncement(`Opened ${suggestion.targetDirectory}`);
  }, [suggestion, secretUnlocked, requestedDosPath, appendLog]);

  const handlePlayRandomGame = useCallback(() => {
    const picked = pickRandomMiniGame();
    retroAudio.play('open');
    setOpenFile(null);
    setShowSystemLog(false);
    setActiveGame(picked);
    appendLog('INFO', `LAUNCHED STANDBY MINI-GAME: ${picked.toUpperCase()}`);
    setAnnouncement(
      `Launched ${picked === 'snake' ? 'Sector Snake' : 'Bad-Sector Breaker'} mini-game.`
    );
  }, [appendLog]);

  const handleRestartRecovery = useCallback(() => {
    if (!is404) return;
    retroAudio.play('open');
    setCurrentDir(ROOT_PATH);
    setSelectedIndex(0);
    setOpenFile(null);
    setShowSystemLog(false);
    setActiveGame(null);
    setBootDone(reducedMotion);
    appendLog('WARN', 'RECOVERY INTERFACE RESTARTED BY OPERATOR');
    setAnnouncement('Restarted recovery check.');
  }, [is404, reducedMotion, appendLog]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (activeGame) {
        return;
      }

      if (is404 && !bootDone) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setBootDone(true);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (openFile) {
          e.preventDefault();
          retroAudio.play('tick');
          setOpenFile(null);
          return;
        }
        if (showSystemLog) {
          e.preventDefault();
          retroAudio.play('tick');
          setShowSystemLog(false);
          return;
        }
        if (is404 && currentDir !== ROOT_PATH) {
          e.preventDefault();
          handleNavigateParent();
          return;
        }
      }

      if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (is404) {
          e.preventDefault();
          handleGoHome();
        }
        return;
      }

      if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (is404) {
          e.preventDefault();
          handleRestartRecovery();
        }
        return;
      }

      if (!is404 || openFile || showSystemLog) {
        return;
      }

      if (/^[0-9a-zA-Z]$/.test(e.key)) {
        const nextSeq = (keySequenceRef.current + e.key.toUpperCase()).slice(-4);
        keySequenceRef.current = nextSeq;
        if (nextSeq.endsWith('404') || nextSeq === 'DISK') {
          unlockSecretVault('KEY_SEQUENCE');
        }
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        retroAudio.play('tick');
        setSelectedIndex((prev) =>
          entries.length === 0 ? 0 : (prev - 1 + entries.length) % entries.length
        );
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        retroAudio.play('tick');
        setSelectedIndex((prev) =>
          entries.length === 0 ? 0 : (prev + 1) % entries.length
        );
      } else if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON' || activeTag === 'A') {
          return;
        }
        const entry = entries[selectedIndex];
        if (entry) {
          e.preventDefault();
          handleOpenEntry(entry);
        }
      } else if (e.key === 'Backspace') {
        if (currentDir !== ROOT_PATH) {
          e.preventDefault();
          handleNavigateParent();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeGame,
    is404,
    bootDone,
    openFile,
    showSystemLog,
    currentDir,
    entries,
    selectedIndex,
    handleNavigateParent,
    handleGoHome,
    handleRestartRecovery,
    handleOpenEntry,
    unlockSecretVault,
  ]);

  return (
    <div className="min-h-screen bg-[#0b0e14] text-[#f7f4e8] flex flex-col justify-between">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <SiteHeader
        currentPage={websitePage}
        is404={is404}
        soundEnabled={soundEnabled}
        onNavigatePage={handleNavigatePage}
        onLogoClick={handleLogoClick}
        onToggleSound={handleToggleSound}
      />

      <main id="main-content" className="flex-1">
        {websitePage ? (
          <WebsitePages
            page={websitePage}
            secretUnlocked={secretUnlocked}
            onNavigatePage={handleNavigatePage}
            onPlayRandomGame={handlePlayRandomGame}
          />
        ) : (
          <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-10 space-y-6">
            {!bootDone ? (
              <BootSequence
                requestedDosPath={requestedDosPath}
                reducedMotion={reducedMotion}
                onComplete={() => setBootDone(true)}
              />
            ) : (
              <>
                <TerminalHeader
                  requestedDosPath={requestedDosPath}
                  suggestion={suggestion}
                  onRecoverSuggested={handleRecoverSuggested}
                  onNavigateWebsite={handleNavigatePage}
                  onInspectSurvived={handleBrowseSurvivingFiles}
                  onPlayRandomGame={handlePlayRandomGame}
                  onGoHome={handleGoHome}
                />

                {secretBannerVisible && (
                  <div
                    role="status"
                    className="border border-[#7ef29d]/80 bg-[#131822] px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono"
                  >
                    <p className="text-xs sm:text-sm text-[#7ef29d]">
                      SECTOR 00 UNLOCKED — Hidden directory{' '}
                      <span className="font-bold">VAULT_02</span> is now mounted
                      in <span className="font-bold">C:\WEBSITE\</span>.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentDir('C:\\WEBSITE\\VAULT_02');
                          setSelectedIndex(0);
                          setSecretBannerVisible(false);
                        }}
                        className="min-h-[40px] border border-[#7ef29d] bg-[#0b0e14] px-3 py-1.5 text-xs font-bold text-[#7ef29d] hover:bg-[#7ef29d] hover:text-[#0b0e14]"
                      >
                        OPEN VAULT_02
                      </button>
                      <button
                        type="button"
                        onClick={() => setSecretBannerVisible(false)}
                        className="min-h-[40px] border border-[#2e394a] px-3 py-1.5 text-xs text-[#b7c2d0] hover:text-[#f7f4e8]"
                      >
                        DISMISS
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start font-mono">
                  <DirectoryExplorer
                    currentDir={currentDir}
                    entries={entries}
                    selectedIndex={selectedIndex}
                    secretUnlocked={secretUnlocked}
                    viewMode={explorerViewMode}
                    inventory={inventory}
                    onChangeViewMode={setExplorerViewMode}
                    onSelectIndex={setSelectedIndex}
                    onOpenEntry={handleOpenEntry}
                    onOpenPath={handleOpenPath}
                    onNavigateParent={handleNavigateParent}
                    onOpenWorkingDirectory={handleOpenHomeDirectory}
                    canNavigateParent={currentDir !== ROOT_PATH}
                  />

                  <SystemStatusPanel
                    suggestion={suggestion}
                    logEntries={combinedLogs}
                    secretUnlocked={secretUnlocked}
                    onOpenHomeDirectory={handleOpenHomeDirectory}
                    onBrowseSurvivingFiles={handleBrowseSurvivingFiles}
                    onRecoverSuggested={handleRecoverSuggested}
                    onPlayRandomGame={handlePlayRandomGame}
                    onOpenSystemLog={() => {
                      retroAudio.play('open');
                      setShowSystemLog(true);
                    }}
                    onRestartRecovery={handleRestartRecovery}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <SiteFooter onNavigatePage={handleNavigatePage} />

      {openFile && (
        <FileViewer
          file={openFile}
          secretUnlocked={secretUnlocked}
          onUnlockSecret={() => unlockSecretVault('LOG_PROBE')}
          onClose={() => {
            retroAudio.play('tick');
            setOpenFile(null);
          }}
          onGoHome={handleGoHome}
        />
      )}

      {showSystemLog && (
        <SystemLogViewer
          entries={combinedLogs}
          onClose={() => {
            retroAudio.play('tick');
            setShowSystemLog(false);
          }}
        />
      )}

      {activeGame && (
        <RecoveryGame
          requestedDosPath={requestedDosPath}
          initialGame={activeGame}
          onClose={() => {
            retroAudio.play('tick');
            setActiveGame(null);
          }}
          onRetryLink={() => {
            retroAudio.play('open');
            setActiveGame(null);
            if (!is404) {
              handleNavigatePage('/deep/missing.html');
            }
          }}
          onGoHome={handleGoHome}
        />
      )}
    </div>
  );
}
