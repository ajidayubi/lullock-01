// All drawing: the night sky, the moon, the slow ring, the lanterns
// and their slots, and the closing breathing cue. Everything is drawn
// with canvas paths and gradients — no images — and the whole scene
// darkens smoothly as the session's dim value grows.
import { CONFIG } from './config.js';
import { breathState, lanternPosition } from './world.js';
import { clamp, lerp } from './random.js';

function dimmedRgb(rgb, dim) {
  const f = 1 - dim * 0.62;
  return `rgb(${Math.round(rgb[0] * f)}, ${Math.round(rgb[1] * f)}, ${Math.round(rgb[2] * f)})`;
}

function drawSky(ctx, world) {
  const { width, height, palette } = CONFIG;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, dimmedRgb(palette.skyTop, world.dim));
  grad.addColorStop(1, dimmedRgb(palette.skyBottom, world.dim));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Stars, twinkling slowly, fading as the scene dims.
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(world.elapsed * star.speed + star.phase);
    const alpha = (0.25 + 0.6 * twinkle) * (1 - world.dim * 0.75);
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = palette.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, world) {
  const { palette } = CONFIG;
  const cx = CONFIG.centreX;
  const cy = CONFIG.centreY;
  const r = 74;
  const dim = world.dim;

  // A soft halo, dimming with the sky.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.6);
  halo.addColorStop(0, palette.moonGlow);
  halo.addColorStop(1, 'rgba(245, 233, 200, 0)');
  ctx.globalAlpha = 1 - dim * 0.5;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Crescent: one arc out, one arc back, filled moon-cream.
  ctx.globalAlpha = 1 - dim * 0.35;
  ctx.fillStyle = palette.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -1.1, 2.4);
  ctx.arc(cx + 40, cy - 16, r * 0.82, 2.4, -1.1, true);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSlots(ctx, world) {
  const { palette } = CONFIG;
  for (const lantern of world.lanterns) {
    const x = CONFIG.centreX + Math.cos(lantern.slotAngle) * CONFIG.ringRadius;
    const y = CONFIG.centreY + Math.sin(lantern.slotAngle) * CONFIG.ringRadius;
    ctx.globalAlpha = lantern.settled ? 0.9 : 0.55;
    ctx.strokeStyle = lantern.settled ? palette.slotSettled : palette.slot;
    ctx.lineWidth = lantern.settled ? 2.5 : 1.5;
    ctx.setLineDash(lantern.settled ? [] : [4, 7]);
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A tiny four-point sparkle inside each empty slot.
    if (!lantern.settled) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = palette.slot;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function drawRing(ctx, world) {
  const { palette } = CONFIG;
  const cx = CONFIG.centreX;
  const cy = CONFIG.centreY;
  ctx.globalAlpha = 1 - world.dim * 0.25;
  ctx.strokeStyle = palette.ringWood;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(cx, cy, CONFIG.ringRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = palette.ringEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, CONFIG.ringRadius - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, CONFIG.ringRadius + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawLanterns(ctx, world) {
  const { palette } = CONFIG;
  for (const lantern of world.lanterns) {
    const pos = lanternPosition(world, lantern);
    const glowR = lantern.settled ? 24 : 30;
    const glowAlpha = lantern.settled
      ? 0.35 + 0.45 * lantern.settleGlow
      : 0.55 * (1 - world.dim * 0.4);
    const glow = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, glowR);
    glow.addColorStop(0, lantern.settled ? 'rgba(232, 149, 107, 0.85)' : 'rgba(255, 207, 138, 0.9)');
    glow.addColorStop(1, 'rgba(255, 207, 138, 0)');
    ctx.globalAlpha = clamp(glowAlpha, 0, 1);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = lantern.settled ? palette.ember : palette.lanternCore;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, lantern.settled ? 7 : 9, 0, Math.PI * 2);
    ctx.fill();
    // A settled lantern keeps a small warm ring where it rests.
    if (lantern.settled) {
      ctx.strokeStyle = palette.slotSettled;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

function drawBreath(ctx, world) {
  const { palette } = CONFIG;
  const cx = CONFIG.centreX;
  const cy = CONFIG.centreY;
  const state = breathState(world);
  // The puzzle fades out as the first breath begins.
  const puzzleFade = clamp(1 - world.breathTime / 2, 0, 1);
  const breathAlpha = clamp(world.breathTime / 2, 0, 1);
  ctx.save();
  ctx.globalAlpha = puzzleFade;
  drawSlots(ctx, world);
  drawRing(ctx, world);
  drawLanterns(ctx, world);
  ctx.restore();

  if (world.settlePauseLeft > 0) return;
  const radius = 62 + state.swell * 78;
  ctx.globalAlpha = breathAlpha;
  ctx.fillStyle = palette.breathFill;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.breathRing;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  drawCentredText(ctx, state.word, cy - radius - 34, 30, palette.text);
  ctx.globalAlpha = 1;
}

function drawCentredText(ctx, text, y, size, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `300 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CONFIG.width / 2, y);
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, world) {
  const { palette } = CONFIG;
  drawSky(ctx, world);
  drawMoon(ctx, world);

  if (world.phase === 'playing') {
    drawSlots(ctx, world);
    drawRing(ctx, world);
    drawLanterns(ctx, world);
  } else {
    drawBreath(ctx, world);
  }

  // Title, always quiet and small.
  drawCentredText(ctx, 'Lullock', 52, 34, palette.text, 1 - world.dim * 0.3);
  drawCentredText(
    ctx,
    'a bedtime puzzle',
    88,
    17,
    palette.textDim,
    (1 - world.dim * 0.3) * 0.9,
  );

  if (world.phase === 'playing' && !world.hasTurned) {
    drawCentredText(
      ctx,
      'Drag the ring slowly, or use ← →',
      CONFIG.height - 52,
      19,
      palette.textDim,
      0.9,
    );
  }
  if (world.phase === 'playing' && world.hasTurned && world.settledCount > 0) {
    drawCentredText(
      ctx,
      'easy… the night is dimming with you',
      CONFIG.height - 52,
      18,
      palette.textDim,
      0.7,
    );
  }
  if (world.phase === 'done') {
    drawCentredText(ctx, 'Sleep well.', CONFIG.height / 2 + 150, 34, palette.text, 0.95);
    drawCentredText(
      ctx,
      'Click anywhere, or press R, to begin again',
      CONFIG.height / 2 + 192,
      17,
      palette.textDim,
      0.8,
    );
  }

  // A gentle vignette so the edges fall away as the session dims.
  const vig = ctx.createRadialGradient(
    CONFIG.width / 2, CONFIG.height / 2, CONFIG.height * 0.42,
    CONFIG.width / 2, CONFIG.height / 2, CONFIG.height * 0.95,
  );
  vig.addColorStop(0, 'rgba(5, 8, 20, 0)');
  vig.addColorStop(1, `rgba(5, 8, 20, ${0.25 + world.dim * 0.45})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
}
