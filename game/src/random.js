// A tiny seeded random source, so the star field and every deterministic
// screenshot look the same on every run. No Math.random in the game.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Small angle helpers, all in radians.
export const TAU = Math.PI * 2;

export function degToRad(degrees) {
  return (degrees * Math.PI) / 180;
}

// Shortest signed distance between two angles, in (-PI, PI].
export function angleDistance(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Smooth ease that approaches a target without ever jumping: with a rate
// of r, the gap closes by (1 - exp(-r * dt)) each step.
export function easeToward(current, target, rate, dt) {
  const t = 1 - Math.exp(-rate * dt);
  return current + (target - current) * t;
}
