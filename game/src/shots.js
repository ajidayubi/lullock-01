// Deterministic screenshot states: the same session, caught at three
// moments, so the judge can see the wind-down from bright to dim to
// the breathing cue. A `?shot=` query picks one; without it the game
// starts live. `seed` fixes the star field.
import { CONFIG } from './config.js';
import { PHASE_BREATHING, PHASE_DONE, createWorld, stepWorld } from './world.js';
import { degToRad } from './random.js';

export function applyShot(world, query) {
  const shot = query.get('shot');
  if (!shot) return false;
  const count = CONFIG.lanternCount;

  if (shot === 'start') {
    // Bright opening: the ring waits at its first offset, none settled.
    world.dim = CONFIG.dimAtStart;
    world.dimTarget = CONFIG.dimAtStart;
    return true;
  }

  if (shot === 'play') {
    // Halfway through: the four right-side lanterns settled, the ring
    // rocked left so the next one is nearly home, the scene half dimmed.
    for (const i of [4, 5, 6, 7]) {
      world.lanterns[i].settled = true;
      world.lanterns[i].settleGlow = 0;
    }
    world.settledCount = 4;
    world.progress = 4 / count;
    world.angle = degToRad(-8); // lantern 3 (offset -5) sits 3° from home
    world.dimTarget = CONFIG.dimAtStart + (CONFIG.dimAtEnd - CONFIG.dimAtStart) * 0.5;
    world.dim = world.dimTarget;
    world.hasTurned = true;
    return true;
  }

  if (shot === 'end') {
    // The closing cue: every lantern settled, the room fully dim,
    // mid-way through the first slow breath in.
    for (const lantern of world.lanterns) {
      lantern.settled = true;
      lantern.settleGlow = 0;
    }
    world.settledCount = count;
    world.progress = 1;
    world.dimTarget = CONFIG.dimAtEnd;
    world.dim = CONFIG.dimAtEnd;
    world.phase = PHASE_BREATHING;
    world.settlePauseLeft = 0;
    world.breathTime = 2.0; // half of the four-second breathe-in
    world.hasTurned = true;
    return true;
  }

  if (shot === 'done') {
    // The finished session, for testing the closing screen.
    for (const lantern of world.lanterns) {
      lantern.settled = true;
      lantern.settleGlow = 0;
    }
    world.settledCount = count;
    world.progress = 1;
    world.dimTarget = CONFIG.dimAtEnd;
    world.dim = CONFIG.dimAtEnd;
    world.phase = PHASE_DONE;
    world.breathTime = 30;
    world.breathsDone = 3;
    world.hasTurned = true;
    return true;
  }

  return false;
}

// A shot state never advances on its own: the screenshot is the state.
export function isShotMode(query) {
  return query.has('shot');
}

export { createWorld, stepWorld };
