// Pointer and keyboard input for the slow ring. A drag turns the ring
// by the angle the pointer sweeps around the centre; arrow keys turn it
// at the gentle capped pace. Both feed the world one angular velocity
// per frame, already capped, so the ring can never spin fast.
import { CONFIG } from './config.js';
import { angleDistance, clamp, degToRad } from './random.js';

export function createInput(canvas, world, onFirstGesture, onRestart) {
  const input = {
    dragging: false,
    velocity: 0, // radians per second while dragging
    lastPointerAngle: 0,
    lastPointerTime: 0,
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CONFIG.width;
    const y = ((event.clientY - rect.top) / rect.height) * CONFIG.height;
    return Math.atan2(y - CONFIG.centreY, x - CONFIG.centreX);
  }

  function pointerRadius(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CONFIG.width;
    const y = ((event.clientY - rect.top) / rect.height) * CONFIG.height;
    return Math.hypot(x - CONFIG.centreX, y - CONFIG.centreY);
  }

  canvas.addEventListener('pointerdown', (event) => {
    onFirstGesture();
    // A click far from the ring restarts a finished session; a click on
    // the ring starts a drag. Clicks elsewhere do nothing.
    if (world.phase === 'done' && pointerRadius(event) > CONFIG.ringRadius + 90) {
      onRestart();
      return;
    }
    input.dragging = true;
    input.lastPointerAngle = pointerAngle(event);
    input.lastPointerTime = performance.now();
    input.velocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const now = performance.now();
    const angle = pointerAngle(event);
    const swept = angleDistance(input.lastPointerAngle, angle);
    const dt = Math.max((now - input.lastPointerTime) / 1000, 0.001);
    const maxTurn = degToRad(CONFIG.maxTurnDegreesPerSecond);
    // The ring follows the hand, but never faster than its gentle cap.
    input.velocity = clamp(swept / dt, -maxTurn, maxTurn);
    input.lastPointerAngle = angle;
    input.lastPointerTime = now;
  });

  function endDrag() {
    input.dragging = false;
    // Keep the capped velocity so the ring coasts down softly.
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      onFirstGesture();
      world.keyDirection = event.key === 'ArrowLeft' ? -1 : 1;
    } else if (event.key === 'r' || event.key === 'R') {
      if (world.phase === 'done') onRestart();
    } else if (event.key === 'm' || event.key === 'M') {
      window.dispatchEvent(new CustomEvent('lullock-mute'));
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' && world.keyDirection === -1) world.keyDirection = 0;
    if (event.key === 'ArrowRight' && world.keyDirection === 1) world.keyDirection = 0;
  });

  return input;
}
