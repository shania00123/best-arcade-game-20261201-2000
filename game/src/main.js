// Prism Breaker entry: fixed-step game loop, screen flow, sound hooks and screenshot staging.
import { STEP } from './config.js';
import { createRandom, seedFromQuery } from './random.js';
import { createWorld, EVENT_BRICK, EVENT_CLEAR, EVENT_CRACK, EVENT_LASER, EVENT_LOSE, EVENT_OVER, EVENT_PADDLE, EVENT_POWER, EVENT_WALL, EVENT_WIN } from './world.js';
import { drawGame, SCREEN_CLEAR, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const random = createRandom(seedFromQuery(window.location.search));
const world = createWorld(random);
const audio = createAudio();
let screen = SCREEN_TITLE;
let best = 0;
let clearTimer = 0;
try { best = Number(window.localStorage.getItem('prism-breaker-best')) || 0; } catch { best = 0; }

function saveBest() {
  best = Math.max(best, world.state.score);
  try { window.localStorage.setItem('prism-breaker-best', String(best)); } catch { /* storage unavailable */ }
}
function startGame() {
  audio.unlock();
  if (screen === SCREEN_PLAY) return;
  if (screen === SCREEN_PAUSE) { screen = SCREEN_PLAY; return; }
  world.reset();
  screen = SCREEN_PLAY;
  status.textContent = 'Prism Breaker started. Level 1.';
}
const input = createInput(canvas, {
  start: startGame,
  launch() { if (screen === SCREEN_PLAY) world.launch(); },
  pause() {
    if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSE; status.textContent = 'Paused.'; }
    else if (screen === SCREEN_PAUSE) screen = SCREEN_PLAY;
  },
  restart() { world.reset(); screen = SCREEN_PLAY; },
  mute() { status.textContent = audio.toggleMute() ? 'Sound off.' : 'Sound on.'; },
});

const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = Math.max(best, staged.best);
  drawGame(ctx, world.state, screen, best);
} else {
  world.reset();
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    accumulator += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === SCREEN_PLAY || screen === SCREEN_CLEAR) {
        const events = world.step(STEP, input);
        if (events & EVENT_PADDLE) audio.paddle();
        if (events & EVENT_WALL) audio.wall();
        if (events & EVENT_BRICK) audio.brick(world.state.combo);
        if (events & EVENT_CRACK) audio.crack();
        if (events & EVENT_POWER) audio.power();
        if (events & EVENT_LASER) audio.laser();
        if (events & EVENT_LOSE) { audio.lose(); status.textContent = `Ball lost. ${world.state.lives} lives left.`; }
        if (events & EVENT_CLEAR) { audio.clear(); screen = SCREEN_CLEAR; clearTimer = 1.4; status.textContent = `Level cleared. Score ${world.state.score}.`; }
        if (events & EVENT_OVER) { audio.over(); screen = SCREEN_OVER; saveBest(); status.textContent = `Game over. Score ${world.state.score}.`; }
        if (events & EVENT_WIN) { audio.clear(); screen = SCREEN_WIN; saveBest(); status.textContent = `You cleared every level. Score ${world.state.score}.`; }
        if (screen === SCREEN_CLEAR) { clearTimer -= STEP; if (clearTimer <= 0) screen = SCREEN_PLAY; }
      }
    }
    drawGame(ctx, world.state, screen, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
