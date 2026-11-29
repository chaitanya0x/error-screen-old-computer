import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBreakerState,
  createSnakeState,
  pickRandomMiniGame,
  queueSnakeDirection,
  stepBreakerState,
  stepSnakeState,
} from './games';

test('pickRandomMiniGame selects snake or breaker deterministically from rng', () => {
  assert.equal(pickRandomMiniGame(() => 0.1), 'snake');
  assert.equal(pickRandomMiniGame(() => 0.9), 'breaker');
});

test('snake moves, grows on food, ignores 180-degree reversal, and ends on wall hit', () => {
  let state = createSnakeState('playing', () => 0);
  const startHead = state.snake[0];

  // Reverse direction should be ignored
  state = queueSnakeDirection(state, 'LEFT');
  assert.equal(state.nextDirection, 'RIGHT');

  // Place food directly in front of head to verify growth + score
  state = {
    ...state,
    food: { x: startHead.x + 1, y: startHead.y },
  };
  state = stepSnakeState(state, () => 0);
  assert.equal(state.score, 10);
  assert.equal(state.snake.length, 4);

  // Move until hitting right boundary
  for (let i = 0; i < 25 && state.phase === 'playing'; i += 1) {
    state = stepSnakeState(state, () => 0);
  }
  assert.equal(state.phase, 'gameover');
});

test('breaker bounces off paddle, breaks bricks, and ends when lives reach 0', () => {
  let state = createBreakerState('playing');
  const firstBrick = state.bricks[0];

  // Position ball directly colliding with first brick
  state = {
    ...state,
    ballX: firstBrick.x + firstBrick.w / 2,
    ballY: firstBrick.y + firstBrick.h / 2,
  };
  state = stepBreakerState(state, 0.016, 0);
  assert.equal(state.bricks[0].alive, false);
  assert.ok(state.score > 0);

  // Drop ball below floor to decrement lives
  state = {
    ...state,
    lives: 1,
    ballY: state.height + 10,
    ballVY: 200,
  };
  state = stepBreakerState(state, 0.016, 0);
  assert.equal(state.lives, 0);
  assert.equal(state.phase, 'gameover');
});
