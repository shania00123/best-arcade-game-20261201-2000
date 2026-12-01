// Screenshot scenes: each stages the real simulation with a paddle autopilot so frames are genuine play.
import { FIELD, STEP } from './config.js';
import { EVENT_CLEAR, EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

// Autopilot: track the lowest falling ball, biased to centre the paddle on its landing spot.
function autopilot(state) {
  let target = FIELD.width / 2;
  let lowest = -1;
  for (const ball of state.balls) {
    if (ball.stuck) { target = ball.x; continue; }
    if (ball.vy > 0 && ball.y > lowest) { lowest = ball.y; target = ball.x + ball.vx * 0.22; }
  }
  for (const drop of state.drops) if (drop.y > 420) target = drop.x;
  return { move: 0, pointerX: target, fire: state.effects.laser > 0 };
}
function playSeconds(world, seconds) {
  world.launch();
  let events = 0;
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    events = world.step(STEP, autopilot(world.state));
    if (events & (EVENT_OVER | EVENT_WIN)) break;
    if (world.state.balls.some((b) => b.stuck)) world.launch();
  }
  return events;
}
/** Stage cover (title over live level), play (mid-level action), action (later level, effects on) or end (game over). */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cover') {
    playSeconds(world, 2.5);
    return { screen: SCREEN_TITLE, best: world.state.score };
  }
  if (name === 'play') {
    playSeconds(world, 6);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'action') {
    // Effects lit over a still-dense wall so the frame shows depth, not a cleared opener.
    playSeconds(world, 4);
    world.state.effects.wide = 12;
    world.state.effects.laser = 10;
    world.state.shield = true;
    playSeconds(world, 2.5);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // end: drain lives honestly by parking the paddle in a corner until the run ends.
  world.launch();
  for (let i = 0; i < 240 / STEP; i += 1) {
    const events = world.step(STEP, { move: 0, pointerX: 40, fire: false });
    if (events & EVENT_OVER) break;
    if (world.state.balls.some((b) => b.stuck)) world.launch();
  }
  return { screen: world.state.won ? SCREEN_WIN : SCREEN_OVER, best: world.state.score };
}
