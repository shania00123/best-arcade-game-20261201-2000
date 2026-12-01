// Prism Breaker world simulation: paddle, balls, bricks, power-ups, lasers, particles and scoring.
import { BALL, BRICK, BRICK_HITS, FIELD, LEVELS, MAX_LIVES, PADDLE, POWERUPS, POWERUP_DROP_CHANCE, SCORE, START_LIVES } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PADDLE = 1;
export const EVENT_WALL = 2;
export const EVENT_BRICK = 4;
export const EVENT_CRACK = 8;
export const EVENT_POWER = 16;
export const EVENT_LASER = 32;
export const EVENT_LOSE = 64;
export const EVENT_CLEAR = 128;
export const EVENT_OVER = 256;
export const EVENT_WIN = 512;

export function brickRect(col, row) {
  return {
    x: BRICK.left + col * (BRICK.width + BRICK.gap),
    y: BRICK.top + row * (BRICK.height + BRICK.gap),
    width: BRICK.width,
    height: BRICK.height,
  };
}

export function createWorld(random) {
  const state = {
    score: 0, lives: START_LIVES, levelIndex: 0, combo: 0, bestCombo: 0,
    bricksLeft: 0, time: 0, shake: 0, shield: false, over: false, won: false,
    paddle: { x: FIELD.width / 2 - PADDLE.width / 2, width: PADDLE.width, targetX: null },
    balls: [], bricks: [], drops: [], bolts: [], particles: [], floaters: [],
    effects: { wide: 0, slow: 0, laser: 0 }, laserCooldown: 0, serveTimer: 0,
  };

  function makeBall(x, y, angle, speed) {
    return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, stuck: false };
  }
  function levelSpeed() {
    return BALL.baseSpeed * LEVELS[state.levelIndex].speed * (state.effects.slow > 0 ? 0.62 : 1);
  }
  function loadLevel(index) {
    state.levelIndex = index;
    state.bricks = [];
    state.drops = [];
    state.bolts = [];
    state.bricksLeft = 0;
    const plan = LEVELS[index];
    for (let row = 0; row < plan.rows.length; row += 1) {
      const line = plan.rows[row];
      for (let col = 0; col < line.length; col += 1) {
        const ch = line[col];
        if (ch === '.') continue;
        const kind = Number(ch);
        const rect = brickRect(col, row);
        state.bricks.push({ ...rect, col, row, kind, hits: BRICK_HITS[kind], maxHits: BRICK_HITS[kind], alive: true, flash: 0 });
        state.bricksLeft += 1;
      }
    }
    resetServe();
  }
  function resetServe() {
    state.paddle.width = state.effects.wide > 0 ? PADDLE.wideWidth : PADDLE.width;
    state.paddle.x = FIELD.width / 2 - state.paddle.width / 2;
    state.balls = [makeBall(FIELD.width / 2, PADDLE.y - BALL.radius - 2, -Math.PI / 2, levelSpeed())];
    state.balls[0].stuck = true;
    state.serveTimer = 0;
    state.combo = 0;
  }
  function burst(x, y, colour, count) {
    for (let i = 0; i < count; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const sp = random.range(60, 340);
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: random.range(0.25, 0.7), age: 0, colour, size: random.range(2, 5) });
    }
  }
  function floater(x, y, text, colour) {
    state.floaters.push({ x, y, text, colour, age: 0, life: 0.9 });
  }
  function applyPower(id, events) {
    const def = POWERUPS.find((p) => p.id === id);
    if (!def) return events;
    if (id === 'wide') state.effects.wide = def.seconds;
    if (id === 'slow') state.effects.slow = def.seconds;
    if (id === 'laser') state.effects.laser = def.seconds;
    if (id === 'life') state.lives = Math.min(MAX_LIVES, state.lives + 1);
    if (id === 'shield') state.shield = true;
    if (id === 'multi') {
      const src = state.balls.find((b) => !b.stuck) || state.balls[0];
      if (src) {
        const sp = Math.hypot(src.vx, src.vy) || levelSpeed();
        const base = Math.atan2(src.vy, src.vx);
        state.balls.push(makeBall(src.x, src.y, base - 0.45, sp), makeBall(src.x, src.y, base + 0.45, sp));
      }
    }
    floater(state.paddle.x + state.paddle.width / 2, PADDLE.y - 26, def.name.toUpperCase(), def.colour);
    return events | EVENT_POWER;
  }
  function hitBrick(brick, ball) {
    brick.hits -= 1;
    brick.flash = 0.12;
    if (brick.hits > 0) return EVENT_CRACK;
    brick.alive = false;
    state.bricksLeft -= 1;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const base = brick.kind === 7 ? SCORE.prism : brick.kind === 6 ? SCORE.armoured : SCORE.brick;
    const gained = base + (state.combo - 1) * SCORE.comboStep;
    state.score += gained;
    burst(brick.x + brick.width / 2, brick.y + brick.height / 2, '#ffffff', 10);
    floater(brick.x + brick.width / 2, brick.y, `+${gained}`, '#ffe45e');
    if (random.chance(POWERUP_DROP_CHANCE)) {
      const def = random.pick(POWERUPS);
      state.drops.push({ x: brick.x + brick.width / 2, y: brick.y + brick.height, vy: 190, def });
    }
    return EVENT_BRICK;
  }
  function bounceOffBrick(ball, brick) {
    const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
    const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
    if (overlapX < overlapY) ball.vx = ball.x < brick.x + brick.width / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
    else ball.vy = ball.y < brick.y + brick.height / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
  }
  function stepBall(ball, dt) {
    let events = EVENT_NONE;
    if (ball.stuck) {
      ball.x = state.paddle.x + state.paddle.width / 2;
      ball.y = PADDLE.y - BALL.radius - 2;
      return events;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < FIELD.wall + BALL.radius) { ball.x = FIELD.wall + BALL.radius; ball.vx = Math.abs(ball.vx); events |= EVENT_WALL; }
    if (ball.x > FIELD.width - FIELD.wall - BALL.radius) { ball.x = FIELD.width - FIELD.wall - BALL.radius; ball.vx = -Math.abs(ball.vx); events |= EVENT_WALL; }
    if (ball.y < FIELD.hudTop + BALL.radius) { ball.y = FIELD.hudTop + BALL.radius; ball.vy = Math.abs(ball.vy); events |= EVENT_WALL; }
    // Paddle bounce: hit position steers the angle, centre is straight up, edges are sharp.
    if (ball.vy > 0 && ball.y + BALL.radius >= PADDLE.y && ball.y - BALL.radius <= PADDLE.y + PADDLE.height
      && ball.x >= state.paddle.x - BALL.radius && ball.x <= state.paddle.x + state.paddle.width + BALL.radius) {
      const rel = (ball.x - (state.paddle.x + state.paddle.width / 2)) / (state.paddle.width / 2);
      const angle = -Math.PI / 2 + Math.max(-1, Math.min(1, rel)) * 1.05;
      const sp = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) + 4);
      ball.vx = Math.cos(angle) * sp;
      ball.vy = Math.sin(angle) * sp;
      ball.y = PADDLE.y - BALL.radius - 1;
      state.combo = 0;
      events |= EVENT_PADDLE;
    }
    for (const brick of state.bricks) {
      if (!brick.alive) continue;
      if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width
        || ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
      bounceOffBrick(ball, brick);
      events |= hitBrick(brick, ball);
      break;
    }
    return events;
  }

  return {
    state,
    reset() {
      state.score = 0; state.lives = START_LIVES; state.combo = 0; state.bestCombo = 0;
      state.time = 0; state.over = false; state.won = false; state.shield = false;
      state.effects = { wide: 0, slow: 0, laser: 0 };
      state.particles = []; state.floaters = [];
      loadLevel(0);
    },
    launch() {
      for (const ball of state.balls) {
        if (!ball.stuck) continue;
        ball.stuck = false;
        const sp = levelSpeed();
        const angle = -Math.PI / 2 + random.range(-0.35, 0.35);
        ball.vx = Math.cos(angle) * sp;
        ball.vy = Math.sin(angle) * sp;
      }
    },
    // input: { move: -1|0|1, pointerX: number|null, fire: boolean }
    step(dt, input) {
      let events = EVENT_NONE;
      if (state.over || state.won) return events;
      state.time += dt;
      state.shake = Math.max(0, state.shake - dt * 26);
      for (const key of ['wide', 'slow', 'laser']) state.effects[key] = Math.max(0, state.effects[key] - dt);
      state.paddle.width = state.effects.wide > 0 ? PADDLE.wideWidth : PADDLE.width;
      if (input.pointerX !== null && input.pointerX !== undefined) {
        const target = input.pointerX - state.paddle.width / 2;
        const dx = target - state.paddle.x;
        const maxMove = PADDLE.speed * 1.7 * dt;
        state.paddle.x += Math.max(-maxMove, Math.min(maxMove, dx));
      } else {
        state.paddle.x += (input.move || 0) * PADDLE.speed * dt;
      }
      state.paddle.x = Math.max(FIELD.wall, Math.min(FIELD.width - FIELD.wall - state.paddle.width, state.paddle.x));
      state.laserCooldown = Math.max(0, state.laserCooldown - dt);
      if (input.fire && state.effects.laser > 0 && state.laserCooldown === 0) {
        state.bolts.push({ x: state.paddle.x + 14, y: PADDLE.y - 6 }, { x: state.paddle.x + state.paddle.width - 14, y: PADDLE.y - 6 });
        state.laserCooldown = 0.22;
        events |= EVENT_LASER;
      }
      for (const bolt of state.bolts) {
        bolt.y -= 720 * dt;
        for (const brick of state.bricks) {
          if (!brick.alive) continue;
          if (bolt.x >= brick.x && bolt.x <= brick.x + brick.width && bolt.y >= brick.y && bolt.y <= brick.y + brick.height) {
            bolt.y = -999;
            events |= hitBrick(brick, null);
            break;
          }
        }
      }
      state.bolts = state.bolts.filter((b) => b.y > FIELD.hudTop - 20);
      for (const ball of state.balls) events |= stepBall(ball, dt);
      // Floor: shield saves the ball once, otherwise a lost last ball costs a life.
      for (const ball of state.balls) {
        if (ball.stuck || ball.y - BALL.radius <= FIELD.height) continue;
        if (state.shield) {
          state.shield = false;
          ball.y = FIELD.height - BALL.radius - 4;
          ball.vy = -Math.abs(ball.vy);
          floater(ball.x, FIELD.height - 40, 'SHIELD SAVE', '#7ef0e0');
          events |= EVENT_WALL;
        } else ball.dead = true;
      }
      const before = state.balls.length;
      state.balls = state.balls.filter((b) => !b.dead);
      if (state.balls.length === 0 && before > 0) {
        state.lives -= 1;
        state.shake = 9;
        events |= EVENT_LOSE;
        if (state.lives <= 0) { state.over = true; events |= EVENT_OVER; }
        else resetServe();
      }
      for (const drop of state.drops) {
        drop.y += drop.vy * dt;
        if (drop.y >= PADDLE.y && drop.y <= PADDLE.y + PADDLE.height + 8
          && drop.x >= state.paddle.x && drop.x <= state.paddle.x + state.paddle.width) {
          drop.caught = true;
          events = applyPower(drop.def.id, events);
        }
      }
      state.drops = state.drops.filter((d) => !d.caught && d.y < FIELD.height + 20);
      for (const brick of state.bricks) brick.flash = Math.max(0, brick.flash - dt);
      for (const p of state.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
      state.particles = state.particles.filter((p) => p.age < p.life);
      for (const f of state.floaters) { f.age += dt; f.y -= 34 * dt; }
      state.floaters = state.floaters.filter((f) => f.age < f.life);
      if (state.bricksLeft <= 0 && !state.over) {
        state.score += SCORE.levelBonus + state.lives * SCORE.lifeBonus;
        events |= EVENT_CLEAR;
        if (state.levelIndex + 1 >= LEVELS.length) { state.won = true; events |= EVENT_WIN; }
        else loadLevel(state.levelIndex + 1);
      }
      return events;
    },
  };
}
