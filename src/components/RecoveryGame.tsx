import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BreakerState,
  createBreakerState,
  createSnakeState,
  MiniGameId,
  MiniGamePhase,
  pickRandomMiniGame,
  queueSnakeDirection,
  SnakeDirection,
  SnakeState,
  stepBreakerState,
  stepSnakeState,
} from '../utils/games';
import { retroAudio } from '../utils/sound';

interface RecoveryGameProps {
  requestedDosPath: string;
  initialGame: MiniGameId;
  onClose: () => void;
  onRetryLink: () => void;
  onGoHome: () => void;
}

function loadBestScore(game: MiniGameId): number {
  try {
    const raw = window.localStorage.getItem(`disk404_best_${game}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(game: MiniGameId, score: number): void {
  try {
    const current = loadBestScore(game);
    if (score > current) {
      window.localStorage.setItem(`disk404_best_${game}`, String(score));
    }
  } catch {
    // Ignore storage errors
  }
}

export function RecoveryGame({
  requestedDosPath,
  initialGame,
  onClose,
  onRetryLink,
  onGoHome,
}: RecoveryGameProps) {
  const [gameId, setGameId] = useState<MiniGameId>(initialGame);
  const [phase, setPhase] = useState<MiniGamePhase>('title');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() =>
    loadBestScore(initialGame)
  );
  const [lives, setLives] = useState<number>(3);
  const [wave, setWave] = useState<number>(1);
  const [endReason, setEndReason] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snakeRef = useRef<SnakeState>(createSnakeState('title'));
  const breakerRef = useRef<BreakerState>(createBreakerState('title'));
  const keysHeldRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const pointerXRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.state = phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  const drawSnake = useCallback((ctx: CanvasRenderingContext2D, s: SnakeState) => {
    const w = 480;
    const h = 320;
    const cellW = w / s.cols;
    const cellH = h / s.rows;

    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(108, 224, 234, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= s.cols; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * cellW, 0);
      ctx.lineTo(x * cellW, h);
      ctx.stroke();
    }
    for (let y = 0; y <= s.rows; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellH);
      ctx.lineTo(w, y * cellH);
      ctx.stroke();
    }

    // Surviving packet target
    ctx.fillStyle = '#7ef29d';
    ctx.fillRect(
      s.food.x * cellW + 3,
      s.food.y * cellH + 3,
      cellW - 6,
      cellH - 6
    );

    s.snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#ffd447' : '#78f0ff';
      ctx.fillRect(
        seg.x * cellW + 2,
        seg.y * cellH + 2,
        cellW - 4,
        cellH - 4
      );
    });
  }, []);

  const drawBreaker = useCallback(
    (ctx: CanvasRenderingContext2D, b: BreakerState) => {
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(0, 0, b.width, b.height);

      ctx.strokeStyle = '#2e394a';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, b.width - 4, b.height - 4);

      for (const brick of b.bricks) {
        if (!brick.alive) continue;
        ctx.fillStyle = brick.kind === 'corrupt' ? '#ff7b72' : '#ffd447';
        ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
        ctx.strokeStyle = '#0b0e14';
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brick.w, brick.h);
      }

      // Paddle
      ctx.fillStyle = '#7ef29d';
      ctx.fillRect(b.paddleX, b.height - 26, b.paddleW, b.paddleH);

      // Signal ball
      ctx.fillStyle = '#f7f4e8';
      ctx.beginPath();
      ctx.arc(b.ballX, b.ballY, b.ballR, 0, Math.PI * 2);
      ctx.fill();
    },
    []
  );

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (gameId === 'snake') {
      drawSnake(ctx, snakeRef.current);
    } else {
      drawBreaker(ctx, breakerRef.current);
    }
  }, [gameId, drawSnake, drawBreaker]);

  const startOrRestart = useCallback(
    (targetGame: MiniGameId = gameId) => {
      keysHeldRef.current = { left: false, right: false };
      pointerXRef.current = null;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (targetGame === 'snake') {
        snakeRef.current = createSnakeState('playing');
      } else {
        breakerRef.current = createBreakerState('playing');
      }
      setScore(0);
      setLives(3);
      setWave(1);
      setEndReason('');
      setBestScore(loadBestScore(targetGame));
      setPhase('playing');
      retroAudio.play('open');
      renderFrame();
    },
    [gameId, renderFrame]
  );

  const switchRandomGame = useCallback(() => {
    const next: MiniGameId =
      gameId === 'snake' ? 'breaker' : pickRandomMiniGame(() => 0.2);
    setGameId(next);
    startOrRestart(next);
  }, [gameId, startOrRestart]);

  useEffect(() => {
    renderFrame();
  }, [renderFrame, phase, gameId]);

  useEffect(() => {
    if (gameId !== 'snake' || phase !== 'playing') return;

    const id = window.setInterval(() => {
      const prevScore = snakeRef.current.score;
      const next = stepSnakeState(snakeRef.current);
      snakeRef.current = next;
      if (next.score !== prevScore) {
        setScore(next.score);
        saveBestScore('snake', next.score);
        setBestScore(loadBestScore('snake'));
        retroAudio.play('tick');
      }
      if (next.phase === 'gameover') {
        setEndReason(next.reason);
        setPhase('gameover');
        retroAudio.play('error');
      }
      renderFrame();
    }, 125);

    return () => window.clearInterval(id);
  }, [gameId, phase, renderFrame]);

  useEffect(() => {
    if (gameId !== 'breaker' || phase !== 'playing') return;

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;

      const prev = breakerRef.current;
      const dir: -1 | 0 | 1 =
        keysHeldRef.current.left && !keysHeldRef.current.right
          ? -1
          : keysHeldRef.current.right && !keysHeldRef.current.left
          ? 1
          : 0;

      const next = stepBreakerState(prev, rawDt, dir, pointerXRef.current);
      breakerRef.current = next;

      if (next.score !== prev.score) {
        setScore(next.score);
        saveBestScore('breaker', next.score);
        setBestScore(loadBestScore('breaker'));
        retroAudio.play('tick');
      }
      if (next.lives !== prev.lives) {
        setLives(next.lives);
        retroAudio.play('error');
      }
      if (next.wave !== prev.wave) {
        setWave(next.wave);
        retroAudio.play('unlock');
      }
      if (next.phase === 'gameover') {
        setEndReason(next.reason);
        setPhase('gameover');
      }

      renderFrame();
      if (next.phase === 'playing') {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameId, phase, renderFrame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startOrRestart(gameId);
        return;
      }

      if (e.key.toLowerCase() === 'p') {
        if (phase === 'playing') {
          e.preventDefault();
          setPhase('paused');
        } else if (phase === 'paused') {
          e.preventDefault();
          setPhase('playing');
        }
        return;
      }

      if (phase !== 'playing') return;

      if (gameId === 'snake') {
        const keyMap: Record<string, SnakeDirection> = {
          ArrowUp: 'UP',
          w: 'UP',
          W: 'UP',
          ArrowDown: 'DOWN',
          s: 'DOWN',
          S: 'DOWN',
          ArrowLeft: 'LEFT',
          a: 'LEFT',
          A: 'LEFT',
          ArrowRight: 'RIGHT',
          d: 'RIGHT',
          D: 'RIGHT',
        };
        const dir = keyMap[e.key];
        if (dir) {
          e.preventDefault();
          snakeRef.current = queueSnakeDirection(snakeRef.current, dir);
        }
      } else {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          pointerXRef.current = null;
          keysHeldRef.current.left = true;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          pointerXRef.current = null;
          keysHeldRef.current.right = true;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysHeldRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysHeldRef.current.right = false;
      }
    };

    const clearKeys = () => {
      keysHeldRef.current = { left: false, right: false };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [gameId, phase, onClose, startOrRestart]);

  const handleCanvasPointer = (clientX: number) => {
    if (gameId !== 'breaker' || phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 480 / Math.max(rect.width, 1);
    pointerXRef.current = (clientX - rect.left) * scaleX;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e14]/90 p-3 sm:p-5"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recovery-game-title"
        className="w-full max-w-2xl border-2 border-[#ffd447] bg-[#141922] shadow-2xl flex flex-col max-h-[94vh] overflow-y-auto"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e394a] bg-[#0b0e14] px-4 py-3">
          <div>
            <p className="text-xs text-[#7ef29d]">
              STANDBY ARCADE · PLAY WHILE LINK IS MISSING
            </p>
            <h2
              id="recovery-game-title"
              className="text-base sm:text-lg font-bold text-[#ffd447]"
            >
              {gameId === 'snake'
                ? 'SECTOR SNAKE (1997)'
                : 'BAD-SECTOR BREAKER (1997)'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={switchRandomGame}
              className="min-h-[40px] border border-[#78f0ff] bg-[#0b0e14] px-3 py-1.5 text-xs font-semibold text-[#78f0ff] hover:bg-[#78f0ff] hover:text-[#0b0e14]"
            >
              SWITCH GAME
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] border border-[#ffd447] bg-[#0b0e14] px-3 py-1.5 text-xs font-bold text-[#ffd447] hover:bg-[#ffd447] hover:text-[#0b0e14]"
            >
              EXIT GAME [ESC]
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2e394a]/70 bg-[#141922] px-4 py-2 text-xs sm:text-sm tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              SCORE: <strong className="text-[#ffd447]">{score}</strong>
            </span>
            <span>
              BEST: <strong className="text-[#7ef29d]">{bestScore}</strong>
            </span>
            {gameId === 'breaker' && (
              <>
                <span>
                  LIVES: <strong className="text-[#ff7b72]">{lives}</strong>
                </span>
                <span>
                  WAVE: <strong className="text-[#78f0ff]">{wave}</strong>
                </span>
              </>
            )}
          </div>

          {phase === 'playing' || phase === 'paused' ? (
            <button
              type="button"
              onClick={() =>
                setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))
              }
              className="min-h-[36px] border border-[#2e394a] bg-[#0b0e14] px-3 py-1 text-xs font-semibold text-[#f7f4e8] hover:border-[#ffd447]"
            >
              {phase === 'paused' ? 'RESUME [P]' : 'PAUSE [P]'}
            </button>
          ) : null}
        </div>

        <div className="relative bg-[#0b0e14] p-3 sm:p-4 flex justify-center">
          <div className="relative w-full max-w-[480px]">
            <canvas
              ref={canvasRef}
              width={480}
              height={320}
              onMouseMove={(e) => handleCanvasPointer(e.clientX)}
              onTouchMove={(e) => {
                if (e.touches[0]) handleCanvasPointer(e.touches[0].clientX);
              }}
              className="w-full h-auto border border-[#2e394a] bg-[#0b0e14] block touch-none"
            />

            {phase === 'title' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0e14]/92 p-5 text-center space-y-4">
                <p className="text-xs tracking-wider text-[#7ef29d]">
                  READY ON DISK 1
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#ffd447]">
                  {gameId === 'snake'
                    ? 'SECTOR SNAKE'
                    : 'BAD-SECTOR BREAKER'}
                </h3>
                <p className="text-xs sm:text-sm text-[#b7c2d0] max-w-sm">
                  {gameId === 'snake'
                    ? 'Collect green data packets with Arrow keys, WASD, or the touch pad below.'
                    : 'Deflect the pulse with Left/Right, A/D, mouse, or touch to clear bad 404 blocks.'}
                </p>
                <button
                  type="button"
                  data-start="true"
                  onClick={() => startOrRestart(gameId)}
                  className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-5 py-2 text-sm font-bold text-[#0b0e14] hover:bg-[#78f0ff] hover:border-[#78f0ff]"
                >
                  START GAME [ENTER]
                </button>
              </div>
            )}

            {phase === 'paused' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0e14]/90 p-5 text-center space-y-4">
                <h3 className="text-xl font-bold text-[#78f0ff]">PAUSED</h3>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase('playing')}
                    className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2 text-xs sm:text-sm font-bold text-[#0b0e14]"
                  >
                    RESUME [P]
                  </button>
                  <button
                    type="button"
                    onClick={() => startOrRestart(gameId)}
                    className="min-h-[44px] border border-[#2e394a] bg-[#141922] px-4 py-2 text-xs sm:text-sm font-semibold text-[#f7f4e8]"
                  >
                    RESTART
                  </button>
                </div>
              </div>
            )}

            {phase === 'gameover' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0e14]/92 p-5 text-center space-y-3">
                <p className="text-xs font-bold text-[#ff7b72]">GAME OVER</p>
                <h3 className="text-xl font-bold text-[#ffd447]">
                  FINAL SCORE: {score}
                </h3>
                <p className="text-xs text-[#b7c2d0]">
                  {endReason} Best on this machine: {bestScore}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => startOrRestart(gameId)}
                    className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-4 py-2 text-xs sm:text-sm font-bold text-[#0b0e14] hover:bg-[#78f0ff]"
                  >
                    PLAY AGAIN
                  </button>
                  <button
                    type="button"
                    onClick={switchRandomGame}
                    className="min-h-[44px] border border-[#7ef29d] bg-[#141922] px-4 py-2 text-xs sm:text-sm font-semibold text-[#7ef29d]"
                  >
                    TRY OTHER GAME
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#2e394a]/70 bg-[#141922] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {gameId === 'snake' ? (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Snake touch controls">
              <button
                type="button"
                onClick={() => {
                  snakeRef.current = queueSnakeDirection(snakeRef.current, 'LEFT');
                }}
                className="min-h-[44px] min-w-[52px] border border-[#2e394a] bg-[#0b0e14] px-3 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                LEFT
              </button>
              <button
                type="button"
                onClick={() => {
                  snakeRef.current = queueSnakeDirection(snakeRef.current, 'UP');
                }}
                className="min-h-[44px] min-w-[52px] border border-[#2e394a] bg-[#0b0e14] px-3 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                UP
              </button>
              <button
                type="button"
                onClick={() => {
                  snakeRef.current = queueSnakeDirection(snakeRef.current, 'DOWN');
                }}
                className="min-h-[44px] min-w-[52px] border border-[#2e394a] bg-[#0b0e14] px-3 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                DOWN
              </button>
              <button
                type="button"
                onClick={() => {
                  snakeRef.current = queueSnakeDirection(snakeRef.current, 'RIGHT');
                }}
                className="min-h-[44px] min-w-[52px] border border-[#2e394a] bg-[#0b0e14] px-3 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                RIGHT
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2" aria-label="Paddle touch controls">
              <button
                type="button"
                onMouseDown={() => {
                  pointerXRef.current = null;
                  keysHeldRef.current.left = true;
                }}
                onMouseUp={() => {
                  keysHeldRef.current.left = false;
                }}
                onMouseLeave={() => {
                  keysHeldRef.current.left = false;
                }}
                onTouchStart={() => {
                  pointerXRef.current = null;
                  keysHeldRef.current.left = true;
                }}
                onTouchEnd={() => {
                  keysHeldRef.current.left = false;
                }}
                className="min-h-[44px] border border-[#2e394a] bg-[#0b0e14] px-4 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                MOVE LEFT
              </button>
              <button
                type="button"
                onMouseDown={() => {
                  pointerXRef.current = null;
                  keysHeldRef.current.right = true;
                }}
                onMouseUp={() => {
                  keysHeldRef.current.right = false;
                }}
                onMouseLeave={() => {
                  keysHeldRef.current.right = false;
                }}
                onTouchStart={() => {
                  pointerXRef.current = null;
                  keysHeldRef.current.right = true;
                }}
                onTouchEnd={() => {
                  keysHeldRef.current.right = false;
                }}
                className="min-h-[44px] border border-[#2e394a] bg-[#0b0e14] px-4 text-xs font-bold text-[#f7f4e8] hover:border-[#ffd447]"
              >
                MOVE RIGHT
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#b7c2d0] hidden sm:inline break-all">
              {requestedDosPath}
            </span>
            <button
              type="button"
              onClick={onRetryLink}
              className="min-h-[44px] border border-[#7ef29d] bg-[#0b0e14] px-3 py-1.5 text-xs font-semibold text-[#7ef29d] hover:bg-[#7ef29d] hover:text-[#0b0e14]"
            >
              CHECK LINK / RECOVER
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[44px] border border-[#ffd447] bg-[#ffd447] px-3.5 py-1.5 text-xs font-bold text-[#0b0e14] hover:bg-[#78f0ff] hover:border-[#78f0ff]"
            >
              GO HOME (/)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
