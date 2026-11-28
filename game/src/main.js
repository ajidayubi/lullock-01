// Lullock's wiring: canvas, loop, input, sound and the shot states.
// The puzzle itself lives in world.js; this file only connects it to
// the browser and keeps the frame step small so the ring can never jump.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawWorld } from './render.js';
import { applyShot, isShotMode } from './shots.js';
import { createWorld, resetWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CONFIG.width, window.innerHeight / CONFIG.height);
  canvas.style.width = `${Math.floor(CONFIG.width * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.height * scale)}px`;
}

function setupCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CONFIG.width * dpr;
  canvas.height = CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
}

const query = new URLSearchParams(window.location.search);
const seed = Number(query.get('seed') || 1);
const world = createWorld(seed);
const shotMode = isShotMode(query);
if (shotMode) applyShot(world, query);

const audio = createAudio();
const input = createInput(canvas, world, () => audio.start(), () => {
  resetWorld(world);
  audio.state.chimeIndex = 0;
});

let settledSeen = 0;
let lastTime = performance.now();

function frame(now) {
  // A stalled tab never jumps the puzzle: a frame counts at most 50 ms.
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (!shotMode) {
    stepWorld(world, dt, input);
    if (world.settledCount > settledSeen) {
      settledSeen = world.settledCount;
      audio.chime();
    }
    audio.update(world);
  }
  drawWorld(ctx, world);
  requestAnimationFrame(frame);
}

setupCanvas();
if (!shotMode) {
  // One still frame first, so the page is never blank while loading.
  drawWorld(ctx, world);
}
requestAnimationFrame(frame);
