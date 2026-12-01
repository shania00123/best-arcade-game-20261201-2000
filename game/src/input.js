// Keyboard, mouse and touch input mapped to paddle movement, launch, pause and restart intents.
export function createInput(canvas, handlers) {
  const keys = new Set();
  const input = { move: 0, pointerX: null, fire: false };
  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }
  function refresh() {
    input.move = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    input.fire = keys.has(' ') || keys.has('spacebar');
  }
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    keys.add(key);
    refresh();
    if (['arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'enter') handlers.start();
    if (key === ' ') handlers.launch();
    if (key === 'p') handlers.pause();
    if (key === 'r') handlers.restart();
    if (key === 'm') handlers.mute();
  });
  window.addEventListener('keyup', (event) => { keys.delete(event.key.toLowerCase()); refresh(); });
  canvas.addEventListener('pointermove', (event) => { input.pointerX = canvasX(event.clientX); });
  canvas.addEventListener('pointerdown', (event) => {
    input.pointerX = canvasX(event.clientX);
    input.fire = true;
    handlers.start();
    handlers.launch();
  });
  canvas.addEventListener('pointerup', () => { input.fire = false; });
  canvas.addEventListener('pointerleave', () => { input.fire = false; });
  return input;
}
