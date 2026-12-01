// Prism Breaker tuning: field geometry, brick palette, power-up table and the eight level plans.
export const FIELD = { width: 1280, height: 720, wall: 26, hudTop: 64 };
export const STEP = 1 / 120;
export const PADDLE = { width: 168, wideWidth: 248, height: 18, y: 668, speed: 980 };
export const BALL = { radius: 10, baseSpeed: 430, maxSpeed: 780, speedPerBrick: 3.2 };
export const BRICK = { cols: 12, rows: 8, width: 92, height: 30, gap: 8, top: 118, left: 44 };
export const SCORE = { brick: 50, armoured: 90, prism: 150, comboStep: 10, levelBonus: 500, lifeBonus: 250 };
export const START_LIVES = 3;
export const MAX_LIVES = 5;

// Brick kinds: 0 empty, 1..5 coloured (1 hit), 6 armoured (2 hits), 7 prism core (3 hits, big points).
export const BRICK_COLOURS = {
  1: '#ff5470', 2: '#ffb347', 3: '#ffe45e', 4: '#5ee88a', 5: '#4dc9ff', 6: '#b8c4d8', 7: '#e879ff',
};
export const BRICK_HITS = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2, 7: 3 };

// Power-ups drop from broken bricks. `seconds` 0 means instant.
export const POWERUPS = [
  { id: 'wide', label: 'W', name: 'Wide paddle', colour: '#5ee88a', seconds: 18 },
  { id: 'multi', label: 'M', name: 'Triple ball', colour: '#4dc9ff', seconds: 0 },
  { id: 'slow', label: 'S', name: 'Slow prism', colour: '#ffe45e', seconds: 10 },
  { id: 'laser', label: 'L', name: 'Paddle lasers', colour: '#ff5470', seconds: 12 },
  { id: 'life', label: '+', name: 'Extra life', colour: '#e879ff', seconds: 0 },
  { id: 'shield', label: 'O', name: 'Floor shield', colour: '#7ef0e0', seconds: 0 },
];
export const POWERUP_DROP_CHANCE = 0.16;

// Eight hand-built levels. Each string is one row of 12 bricks; '.' is empty.
export const LEVELS = [
  { name: 'First Light', speed: 1.0, rows: [
    '111111111111', '222222222222', '333333333333', '444444444444',
    '555555555555', '............', '............', '............'] },
  { name: 'Twin Arches', speed: 1.05, rows: [
    '11..3333..11', '11.344443.11', '.5.3....3.5.', '.5..3333..5.',
    '..22....22..', '..2.6666.2..', '...2....2...', '............'] },
  { name: 'Prism Garden', speed: 1.1, rows: [
    '1.2.3.4.5.1.', '.2.3.4.5.1.2', '3.4.5.1.2.3.', '.4.5.7.1.2.4',
    '5.1.2.3.4.5.', '.1.2.3.4.5.1', '2.3.4.5.1.2.', '............'] },
  { name: 'The Vault', speed: 1.15, rows: [
    '666666666666', '6..........6', '6.33333333.6', '6.3......3.6',
    '6.3.7777.3.6', '6.3......3.6', '6.33333333.6', '666666666666'] },
  { name: 'Crossfire', speed: 1.2, rows: [
    '1...4444...1', '.2..4..4..2.', '..3.4..4.3..', '...444444...',
    '..3.4..4.3..', '.2..4..4..2.', '1...4444...1', '....6666....'] },
  { name: 'Serpent Wall', speed: 1.26, rows: [
    '11111.......', '....22222...', '.......33333', '....44444...',
    '55555.......', '....66666...', '.......77777', '....11111...'] },
  { name: 'Armoury', speed: 1.32, rows: [
    '666666666666', '655555555556', '65.777777.56', '65.7....7.56',
    '65.7.66.7.56', '65.7....7.56', '65.777777.56', '666666666666'] },
  { name: 'Prism Core', speed: 1.4, rows: [
    '123455432112', '2..........2', '3.66666666.3', '4.6......6.4',
    '5.6.7777.6.5', '4.6......6.4', '3.66666666.3', '123455432112'] },
];
