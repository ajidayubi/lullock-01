// Lullock tuning: every number that shapes the session's pace lives here,
// so the feel can be adjusted without touching the model or the drawing.
export const CONFIG = {
  // Canvas the game is laid out for; the page scales it to the window.
  width: 1280,
  height: 720,

  // The puzzle: eight lanterns on one slow ring, eight fixed slots.
  lanternCount: 8,
  ringRadius: 235,
  centreX: 640,
  centreY: 352,

  // Each lantern's slot sits a little off its lantern's home angle, so
  // the ring must be rocked gently back and forth to settle them all
  // one at a time: turning right settles the positive offsets, turning
  // left the negative ones. Offsets are 11° apart, wider than the
  // settle window, so two lanterns never settle at once.
  slotOffsetsDegrees: [-38, -27, -16, -5, 6, 17, 28, 39],
  // The ring starts here, in degrees: the first turn is the player's.
  startOffsetDegrees: 0,
  // A lantern settles when it drifts within this many degrees of its slot.
  settleWindowDegrees: 5,

  // The ring never turns fast: keys and drags are capped at this speed.
  maxTurnDegreesPerSecond: 16,
  // Drag fling keeps a little of its motion, then fades out.
  inertiaDecayPerSecond: 1.6,
  // Arrow keys ease up to speed instead of jumping to it.
  keyRampPerSecond: 3.0,

  // The scene dims as lanterns settle: dim runs from dimAtStart to dimAtEnd.
  dimAtStart: 0.08,
  dimAtEnd: 0.72,
  // Dimming eases toward its target so it never jumps.
  dimEasePerSecond: 0.55,

  // The ambient hum quiets with the same progress.
  humVolumeAtStart: 0.16,
  humVolumeAtEnd: 0.045,

  // After the last lantern settles, this long before the breathing cue.
  settlePauseSeconds: 1.4,
  // One slow breath: in for 4 s, out for 6 s. Three breaths close the session.
  breatheInSeconds: 4,
  breatheOutSeconds: 6,
  breathsToClose: 3,

  // The night sky's star field: count and twinkle pace.
  starCount: 90,
  starTwinklePerSecond: 0.35,

  // Palette: low-contrast, calm, still readable as the scene darkens.
  palette: {
    skyTop: [26, 35, 64],
    skyBottom: [11, 16, 38],
    moon: '#f5e9c8',
    moonGlow: 'rgba(245, 233, 200, 0.20)',
    ringWood: '#6b4a2f',
    ringWoodDark: '#4a3220',
    ringEdge: '#8a6a45',
    lantern: '#ffcf8a',
    lanternCore: '#fff3d6',
    ember: '#e8956b',
    slot: 'rgba(143, 163, 217, 0.55)',
    slotSettled: 'rgba(255, 207, 138, 0.85)',
    star: '#dfe6ff',
    text: '#e8e4d8',
    textDim: 'rgba(232, 228, 216, 0.62)',
    breathRing: 'rgba(190, 205, 240, 0.75)',
    breathFill: 'rgba(190, 205, 240, 0.10)',
  },
};
