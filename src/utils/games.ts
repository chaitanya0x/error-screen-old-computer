export type MiniGameId = 'snake' | 'breaker';
export type MiniGamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface GridPoint {
  x: number;
  y: number;
}

export type SnakeDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface SnakeState {
  cols: number;
  rows: number;
  snake: GridPoint[];
  direction: SnakeDirection;
  nextDirection: SnakeDirection;
  food: GridPoint;
  score: number;
  phase: MiniGamePhase;
  reason: string;
}

export function pickRandomMiniGame(rng = Math.random): MiniGameId {
  return rng() < 0.5 ? 'snake' : 'breaker';
}

export function isOppositeDirection(
  a: SnakeDirection,
  b: SnakeDirection
): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function spawnSnakeFood(
  cols: number,
  rows: number,
  snake: GridPoint[],
  rng = Math.random
): GridPoint {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  const idx = Math.floor(rng() * free.length) % free.length;
  return free[idx];
}

export function createSnakeState(
  phase: MiniGamePhase = 'title',
  rng = Math.random
): SnakeState {
  const cols = 20;
  const rows = 14;
  const snake: GridPoint[] = [
    { x: 6, y: 7 },
    { x: 5, y: 7 },
    { x: 4, y: 7 },
  ];
  return {
    cols,
    rows,
    snake,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    food: spawnSnakeFood(cols, rows, snake, rng),
    score: 0,
    phase,
    reason: '',
  };
}

export function queueSnakeDirection(
  state: SnakeState,
  dir: SnakeDirection
): SnakeState {
  if (isOppositeDirection(state.direction, dir)) {
    return state;
  }
  return { ...state, nextDirection: dir };
}

export function stepSnakeState(
  state: SnakeState,
  rng = Math.random
): SnakeState {
  if (state.phase !== 'playing') return state;

  const dir = isOppositeDirection(state.direction, state.nextDirection)
    ? state.direction
    : state.nextDirection;

  const head = state.snake[0];
  const delta =
    dir === 'UP'
      ? { x: 0, y: -1 }
      : dir === 'DOWN'
      ? { x: 0, y: 1 }
      : dir === 'LEFT'
      ? { x: -1, y: 0 }
      : { x: 1, y: 0 };

  const nextHead: GridPoint = { x: head.x + delta.x, y: head.y + delta.y };

  if (
    nextHead.x < 0 ||
    nextHead.x >= state.cols ||
    nextHead.y < 0 ||
    nextHead.y >= state.rows
  ) {
    return {
      ...state,
      direction: dir,
      phase: 'gameover',
      reason: 'Hit terminal boundary.',
    };
  }

  const eating = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);

  if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
    return {
      ...state,
      direction: dir,
      phase: 'gameover',
      reason: 'Collided with data tail.',
    };
  }

  const nextSnake = eating
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  const nextScore = eating ? state.score + 10 : state.score;
  const nextFood = eating
    ? spawnSnakeFood(state.cols, state.rows, nextSnake, rng)
    : state.food;

  return {
    ...state,
    snake: nextSnake,
    direction: dir,
    nextDirection: dir,
    food: nextFood,
    score: nextScore,
  };
}

export interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  alive: boolean;
  kind: 'corrupt' | 'amber';
}

export interface BreakerState {
  width: number;
  height: number;
  paddleX: number;
  paddleW: number;
  paddleH: number;
  ballX: number;
  ballY: number;
  ballVX: number;
  ballVY: number;
  ballR: number;
  bricks: Brick[];
  score: number;
  lives: number;
  wave: number;
  phase: MiniGamePhase;
  reason: string;
}

export function buildBreakerBricks(width: number): Brick[] {
  const cols = 7;
  const rows = 4;
  const padX = 18;
  const gap = 8;
  const brickW = (width - padX * 2 - gap * (cols - 1)) / cols;
  const brickH = 18;
  const bricks: Brick[] = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      bricks.push({
        x: padX + c * (brickW + gap),
        y: 36 + r * (brickH + gap),
        w: brickW,
        h: brickH,
        alive: true,
        kind: r === 0 ? 'corrupt' : 'amber',
      });
    }
  }
  return bricks;
}

export function createBreakerState(
  phase: MiniGamePhase = 'title'
): BreakerState {
  const width = 480;
  const height = 320;
  const paddleW = 86;
  return {
    width,
    height,
    paddleX: (width - paddleW) / 2,
    paddleW,
    paddleH: 12,
    ballX: width / 2,
    ballY: height - 56,
    ballVX: 155,
    ballVY: -185,
    ballR: 6,
    bricks: buildBreakerBricks(width),
    score: 0,
    lives: 3,
    wave: 1,
    phase,
    reason: '',
  };
}

export function stepBreakerState(
  state: BreakerState,
  rawDt: number,
  moveDir: -1 | 0 | 1,
  targetPaddleX?: number | null
): BreakerState {
  if (state.phase !== 'playing') return state;
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  const paddleSpeed = 340;
  let paddleX = state.paddleX + moveDir * paddleSpeed * dt;
  if (typeof targetPaddleX === 'number') {
    paddleX = targetPaddleX - state.paddleW / 2;
  }
  paddleX = Math.max(8, Math.min(state.width - state.paddleW - 8, paddleX));

  let ballX = state.ballX + state.ballVX * dt;
  let ballY = state.ballY + state.ballVY * dt;
  let ballVX = state.ballVX;
  let ballVY = state.ballVY;

  if (ballX - state.ballR <= 4) {
    ballX = 4 + state.ballR;
    ballVX = Math.abs(ballVX);
  } else if (ballX + state.ballR >= state.width - 4) {
    ballX = state.width - 4 - state.ballR;
    ballVX = -Math.abs(ballVX);
  }

  if (ballY - state.ballR <= 4) {
    ballY = 4 + state.ballR;
    ballVY = Math.abs(ballVY);
  }

  const paddleTop = state.height - 26;
  if (
    ballVY > 0 &&
    ballY + state.ballR >= paddleTop &&
    ballY - state.ballR <= paddleTop + state.paddleH &&
    ballX >= paddleX - state.ballR &&
    ballX <= paddleX + state.paddleW + state.ballR
  ) {
    const hitOffset = (ballX - (paddleX + state.paddleW / 2)) / (state.paddleW / 2);
    const speed = Math.hypot(ballVX, ballVY);
    const angle = hitOffset * 1.05;
    ballVX = Math.sin(angle) * speed;
    ballVY = -Math.max(120, Math.cos(angle) * speed);
    ballY = paddleTop - state.ballR - 1;
  }

  let score = state.score;
  let bricks = state.bricks;
  let hitBrick = false;

  bricks = state.bricks.map((brick) => {
    if (!brick.alive || hitBrick) return brick;
    const overlapX =
      ballX + state.ballR >= brick.x && ballX - state.ballR <= brick.x + brick.w;
    const overlapY =
      ballY + state.ballR >= brick.y && ballY - state.ballR <= brick.y + brick.h;

    if (overlapX && overlapY) {
      hitBrick = true;
      score += brick.kind === 'corrupt' ? 25 : 15;
      ballVY = -ballVY;
      return { ...brick, alive: false };
    }
    return brick;
  });

  if (bricks.every((b) => !b.alive)) {
    const nextWave = state.wave + 1;
    return {
      ...state,
      paddleX,
      ballX: state.width / 2,
      ballY: state.height - 56,
      ballVX: 165 + nextWave * 12,
      ballVY: -(195 + nextWave * 12),
      bricks: buildBreakerBricks(state.width),
      score: score + 100,
      wave: nextWave,
    };
  }

  if (ballY - state.ballR > state.height) {
    const nextLives = state.lives - 1;
    if (nextLives <= 0) {
      return {
        ...state,
        paddleX,
        bricks,
        score,
        lives: 0,
        phase: 'gameover',
        reason: 'Signal pulse lost.',
      };
    }
    return {
      ...state,
      paddleX,
      bricks,
      score,
      lives: nextLives,
      ballX: paddleX + state.paddleW / 2,
      ballY: state.height - 56,
      ballVX: 155,
      ballVY: -185,
    };
  }

  return {
    ...state,
    paddleX,
    ballX,
    ballY,
    ballVX,
    ballVY,
    bricks,
    score,
  };
}
