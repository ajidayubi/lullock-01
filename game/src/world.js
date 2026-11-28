// The puzzle model: one slow ring, eight lanterns, eight fixed slots,
// and the session's slow wind-down. Pure state and stepping — no DOM,
// no canvas, no sound — so the same rules can be tested headlessly.
//
// A lantern settles when the ring turns it close to its own slot. A
// settled lantern stays fixed in the sky and leaves the ring behind.
// Progress is settled / total. Dimming and quieting both follow it.
// When every lantern has settled, the session closes on a breathing cue.
import { CONFIG } from './config.js';
import { TAU, angleDistance, clamp, degToRad, easeToward, mulberry32 } from './random.js';

export const PHASE_PLAYING = 'playing';
export const PHASE_BREATHING = 'breathing';
export const PHASE_DONE = 'done';

export function createWorld(seed = 1) {
  const count = CONFIG.lanternCount;
  const slotStep = TAU / count;
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < CONFIG.starCount; i += 1) {
    stars.push({
      x: rng() * CONFIG.width,
      y: rng() * CONFIG.height * 0.85,
      radius: 0.6 + rng() * 1.5,
      phase: rng() * TAU,
      speed: 0.4 + rng() * 0.8,
    });
  }
  const lanterns = [];
  for (let i = 0; i < count; i += 1) {
    lanterns.push({
      index: i,
      // Each slot is offset from its lantern's home angle, so the ring
      // must be rocked to settle them one at a time.
      slotAngle: i * slotStep + degToRad(CONFIG.slotOffsetsDegrees[i]),
      settled: false,
      settleGlow: 0, // flares to 1 when it settles, then fades to ember
    });
  }
  return {
    seed,
    stars,
    lanterns,
    // The ring's turn, in radians. Lantern i rides at angle + i * step.
    angle: degToRad(CONFIG.startOffsetDegrees),
    angularVelocity: 0, // radians per second, from drags and keys
    keyDirection: 0, // -1, 0 or 1 while an arrow key is held
    settledCount: 0,
    progress: 0,
    dim: CONFIG.dimAtStart, // eases toward dimTarget as lanterns settle
    dimTarget: CONFIG.dimAtStart,
    phase: PHASE_PLAYING,
    settlePauseLeft: 0,
    breathTime: 0, // seconds inside the breathing cue
    breathsDone: 0,
    // True once the player has turned the ring at all; hides the hint.
    hasTurned: false,
    // Counts up while the ring moves, for the moon's slow drift.
    elapsed: 0,
  };
}

// One step of the session. `input` carries the ring's angular velocity
// for this frame (from pointer drags and arrow keys, already capped).
export function stepWorld(world, dt, input) {
  world.elapsed += dt;
  const maxTurn = degToRad(CONFIG.maxTurnDegreesPerSecond);

  if (world.phase === PHASE_PLAYING) {
    // Keys ease up to speed; a drag sets the velocity directly.
    let velocity = input.velocity;
    if (world.keyDirection !== 0) {
      const target = world.keyDirection * maxTurn;
      const ramp = CONFIG.keyRampPerSecond * dt * maxTurn;
      velocity = clamp(
        world.angularVelocity + clamp(target - world.angularVelocity, -ramp, ramp),
        -maxTurn,
        maxTurn,
      );
    } else if (!input.dragging) {
      // Let a fling coast down gently instead of stopping dead.
      velocity = world.angularVelocity * Math.exp(-CONFIG.inertiaDecayPerSecond * dt);
    }
    world.angularVelocity = clamp(velocity, -maxTurn, maxTurn);
    world.angle += world.angularVelocity * dt;
    if (Math.abs(world.angularVelocity) > 0.0005) world.hasTurned = true;

    // Settle any lantern that has drifted into its slot.
    for (const lantern of world.lanterns) {
      if (lantern.settled) continue;
      const at = world.angle + lantern.index * (TAU / CONFIG.lanternCount);
      if (Math.abs(angleDistance(at, lantern.slotAngle)) < degToRad(CONFIG.settleWindowDegrees)) {
        lantern.settled = true;
        lantern.settleGlow = 1;
        world.settledCount += 1;
      }
    }
    world.progress = world.settledCount / CONFIG.lanternCount;
    world.dimTarget =
      CONFIG.dimAtStart + (CONFIG.dimAtEnd - CONFIG.dimAtStart) * world.progress;

    // Fade each settled lantern's flare toward its ember rest.
    for (const lantern of world.lanterns) {
      if (lantern.settled && lantern.settleGlow > 0) {
        lantern.settleGlow = Math.max(0, lantern.settleGlow - dt * 0.25);
      }
    }

    if (world.settledCount === CONFIG.lanternCount) {
      world.settlePauseLeft = CONFIG.settlePauseSeconds;
      world.phase = PHASE_BREATHING;
      world.breathTime = 0;
      world.breathsDone = 0;
    }
  } else if (world.phase === PHASE_BREATHING) {
    // A short pause while the last chime fades, then the breathing cue.
    if (world.settlePauseLeft > 0) {
      world.settlePauseLeft -= dt;
    } else {
      world.breathTime += dt;
      const cycle = CONFIG.breatheInSeconds + CONFIG.breatheOutSeconds;
      world.breathsDone = Math.floor(world.breathTime / cycle);
      if (world.breathsDone >= CONFIG.breathsToClose) {
        world.phase = PHASE_DONE;
      }
    }
  }

  // The dimming always eases toward its target: never a sudden jump.
  world.dim = easeToward(world.dim, world.dimTarget, CONFIG.dimEasePerSecond, dt);
  return world;
}

// Where lantern i sits on screen right now: settled ones stay at their
// slot, the rest ride the ring.
export function lanternPosition(world, lantern) {
  const angle = lantern.settled
    ? lantern.slotAngle
    : world.angle + lantern.index * (TAU / CONFIG.lanternCount);
  return {
    x: CONFIG.centreX + Math.cos(angle) * CONFIG.ringRadius,
    y: CONFIG.centreY + Math.sin(angle) * CONFIG.ringRadius,
    angle,
  };
}

// The breathing cue's state: 0..1 swell while breathing in, back to 0
// while breathing out, plus which word the cue should show.
export function breathState(world) {
  const cycle = CONFIG.breatheInSeconds + CONFIG.breatheOutSeconds;
  const inCycle = world.breathTime % cycle;
  if (inCycle < CONFIG.breatheInSeconds) {
    const t = inCycle / CONFIG.breatheInSeconds;
    return { swell: t * t * (3 - 2 * t), word: 'Breathe in…' };
  }
  const t = (inCycle - CONFIG.breatheInSeconds) / CONFIG.breatheOutSeconds;
  return { swell: 1 - t * t * (3 - 2 * t), word: 'Breathe out…' };
}

// How quiet the hum should be right now: it fades as the session dims.
export function humVolume(world) {
  return CONFIG.humVolumeAtStart + (CONFIG.humVolumeAtEnd - CONFIG.humVolumeAtStart) * world.progress;
}

// Back to the start: a fresh session with the same seed.
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
  return world;
}
