// Prism Breaker renderer: neon arena, bricks, paddle, balls, drops, particles and screen panels.
import { BALL, BRICK_COLOURS, FIELD, LEVELS, PADDLE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';
export const SCREEN_CLEAR = 'clear';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}
function text(ctx, value, x, y, size, colour, align, bold) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}
function drawArena(ctx, state) {
  ctx.fillStyle = '#070812';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#0d1026';
  ctx.fillRect(FIELD.wall, FIELD.hudTop, FIELD.width - FIELD.wall * 2, FIELD.height - FIELD.hudTop - 8);
  // Starfield dots, fixed pattern so frames stay deterministic.
  ctx.fillStyle = '#232a55';
  for (let i = 0; i < 90; i += 1) {
    const x = FIELD.wall + ((i * 137) % (FIELD.width - FIELD.wall * 2));
    const y = FIELD.hudTop + ((i * 89) % (FIELD.height - FIELD.hudTop - 20));
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.strokeStyle = '#4dc9ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(FIELD.wall, FIELD.height - 6);
  ctx.lineTo(FIELD.wall, FIELD.hudTop);
  ctx.lineTo(FIELD.width - FIELD.wall, FIELD.hudTop);
  ctx.lineTo(FIELD.width - FIELD.wall, FIELD.height - 6);
  ctx.stroke();
  if (state.shield) {
    ctx.fillStyle = '#7ef0e0';
    ctx.fillRect(FIELD.wall, FIELD.height - 12, FIELD.width - FIELD.wall * 2, 5);
  }
}
function drawBricks(ctx, state) {
  for (const brick of state.bricks) {
    if (!brick.alive) continue;
    const colour = brick.flash > 0 ? '#ffffff' : BRICK_COLOURS[brick.kind];
    ctx.fillStyle = colour;
    roundRect(ctx, brick.x, brick.y, brick.width, brick.height, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(brick.x + 6, brick.y + 4, brick.width - 12, 5);
    if (brick.maxHits > 1) {
      ctx.fillStyle = '#070812';
      for (let i = 0; i < brick.hits; i += 1) ctx.fillRect(brick.x + 10 + i * 14, brick.y + brick.height - 9, 9, 4);
    }
    if (brick.kind === 7) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(brick.x + brick.width / 2, brick.y + brick.height / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function drawActors(ctx, state) {
  for (const drop of state.drops) {
    ctx.fillStyle = drop.def.colour;
    roundRect(ctx, drop.x - 17, drop.y - 13, 34, 26, 7);
    ctx.fill();
    text(ctx, drop.def.label, drop.x, drop.y + 7, 17, '#070812', 'center', true);
  }
  ctx.fillStyle = '#ff5470';
  for (const bolt of state.bolts) ctx.fillRect(bolt.x - 3, bolt.y - 14, 6, 16);
  // Paddle with glowing core and laser cannons when armed.
  ctx.fillStyle = '#4dc9ff';
  roundRect(ctx, state.paddle.x, PADDLE.y, state.paddle.width, PADDLE.height, 9);
  ctx.fill();
  ctx.fillStyle = '#e8fbff';
  ctx.fillRect(state.paddle.x + 12, PADDLE.y + 6, state.paddle.width - 24, 5);
  if (state.effects.laser > 0) {
    ctx.fillStyle = '#ff5470';
    ctx.fillRect(state.paddle.x + 10, PADDLE.y - 9, 8, 10);
    ctx.fillRect(state.paddle.x + state.paddle.width - 18, PADDLE.y - 9, 8, 10);
  }
  for (const ball of state.balls) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e879ff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    text(ctx, f.text, f.x, f.y, 20, f.colour, 'center', true);
  }
  ctx.globalAlpha = 1;
}
export function drawHud(ctx, state, best) {
  ctx.fillStyle = '#05060f';
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudTop);
  text(ctx, 'PRISM BREAKER', 34, 40, 26, '#4dc9ff', 'left', true);
  text(ctx, `SCORE ${state.score}`, 330, 40, 24, '#ffffff', 'left', true);
  text(ctx, `BEST ${Math.max(best, state.score)}`, 560, 40, 20, '#9fb4d8', 'left', false);
  text(ctx, `LEVEL ${state.levelIndex + 1}/8 ${LEVELS[state.levelIndex].name.toUpperCase()}`, 760, 40, 20, '#ffe45e', 'left', true);
  for (let i = 0; i < state.lives; i += 1) {
    ctx.fillStyle = '#ff5470';
    ctx.beginPath();
    ctx.arc(1120 + i * 30, 32, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'LIVES', 1046, 40, 18, '#9fb4d8', 'left', false);
  if (state.combo >= 3) text(ctx, `COMBO x${state.combo}`, FIELD.width / 2, 96, 26, '#e879ff', 'center', true);
  const fx = [];
  if (state.effects.wide > 0) fx.push(`WIDE ${Math.ceil(state.effects.wide)}s`);
  if (state.effects.slow > 0) fx.push(`SLOW ${Math.ceil(state.effects.slow)}s`);
  if (state.effects.laser > 0) fx.push(`LASER ${Math.ceil(state.effects.laser)}s`);
  if (state.shield) fx.push('SHIELD');
  if (fx.length) text(ctx, fx.join('   '), 40, FIELD.height - 18, 18, '#7ef0e0', 'left', true);
  text(ctx, `BRICKS ${state.bricksLeft}`, FIELD.width - 40, FIELD.height - 18, 18, '#9fb4d8', 'right', false);
}
function panel(ctx, title, lines, colour) {
  ctx.fillStyle = 'rgba(5,6,18,0.82)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#0d1026';
  roundRect(ctx, 290, 170, 700, 380, 18);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  roundRect(ctx, 290, 170, 700, 380, 18);
  ctx.stroke();
  text(ctx, title, FIELD.width / 2, 262, 58, colour, 'center', true);
  lines.forEach((line, i) => text(ctx, line, FIELD.width / 2, 322 + i * 36, 23, '#e8ecff', 'center', false));
}
export function drawGame(ctx, state, screen, best) {
  ctx.save();
  if (state.shake > 0) ctx.translate((state.shake % 3) - 1.5, (state.shake % 2) - 1);
  drawArena(ctx, state);
  drawBricks(ctx, state);
  drawActors(ctx, state);
  ctx.restore();
  drawHud(ctx, state, best);
  if (screen === SCREEN_TITLE) {
    panel(ctx, 'PRISM BREAKER', [
      'Shatter every brick across 8 neon levels.',
      'Move: mouse, touch or arrow keys / A D',
      'Launch: click or Space    Laser: hold Space',
      'Pause: P    Restart: R    Mute: M',
      'Catch falling letters: W wide, M triple ball,',
      'S slow, L lasers, + life, O floor shield.',
      'Press Enter or click to play',
    ], '#4dc9ff');
  } else if (screen === SCREEN_PAUSE) {
    panel(ctx, 'PAUSED', [`Score ${state.score}   Level ${state.levelIndex + 1}`, 'Press P to resume'], '#ffe45e');
  } else if (screen === SCREEN_OVER) {
    panel(ctx, 'GAME OVER', [
      `Final score ${state.score}`, `Best combo x${state.bestCombo}`,
      `Reached level ${state.levelIndex + 1}: ${LEVELS[state.levelIndex].name}`,
      'Press Enter or click to play again',
    ], '#ff5470');
  } else if (screen === SCREEN_WIN) {
    panel(ctx, 'PRISM MASTERED', [
      `You cleared all 8 levels. Final score ${state.score}`,
      `Best combo x${state.bestCombo}   Lives left ${state.lives}`,
      'Press Enter or click to play again',
    ], '#5ee88a');
  } else if (screen === SCREEN_CLEAR) {
    text(ctx, `LEVEL ${state.levelIndex + 1} — ${LEVELS[state.levelIndex].name.toUpperCase()}`, FIELD.width / 2, 150, 34, '#ffe45e', 'center', true);
  }
  if (screen === SCREEN_PLAY && state.balls.some((b) => b.stuck)) {
    text(ctx, 'CLICK OR PRESS SPACE TO LAUNCH', FIELD.width / 2, PADDLE.y - 34, 22, '#ffffff', 'center', true);
  }
}
