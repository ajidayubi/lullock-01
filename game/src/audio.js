// The sound of winding down: one soft pad that hums under the session
// and quiets as the lanterns settle, plus a gentle chime each time one
// does. Everything is synthesized with WebAudio — no audio files, no
// network — and nothing sounds until the player's first gesture, as
// browsers require. M mutes and unmutes.
import { humVolume } from './world.js';

// A small pentatonic ladder, low to high, so each settle chimes a
// little higher than the last without ever sounding bright or sharp.
const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

export function createAudio() {
  const audio = {
    context: null,
    padGain: null,
    masterGain: null,
    started: false,
    muted: false,
    chimeIndex: 0,
  };

  function start() {
    if (audio.started) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audio.context = ctx;
    audio.masterGain = ctx.createGain();
    audio.masterGain.gain.value = audio.muted ? 0 : 1;
    audio.masterGain.connect(ctx.destination);

    // The pad: two low sines a fifth apart, through a soft lowpass, so
    // quiet it sounds like a hum and loud it still never bites.
    audio.padGain = ctx.createGain();
    audio.padGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(audio.padGain);
    audio.padGain.connect(audio.masterGain);
    for (const [freq, gain] of [[110, 0.5], [164.81, 0.3], [220, 0.18]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    }
    // A slow swell on the pad, so it fades in instead of switching on.
    audio.padGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2.5);
    audio.started = true;
  }

  // The pad follows the session: quieter with every settled lantern.
  function update(world) {
    if (!audio.started) return;
    const target = humVolume(world);
    audio.padGain.gain.setTargetAtTime(target, audio.context.currentTime, 0.8);
  }

  // One soft chime: a sine that blooms and fades over two seconds.
  function chime() {
    if (!audio.started || audio.muted) return;
    const ctx = audio.context;
    const note = CHIME_NOTES[audio.chimeIndex % CHIME_NOTES.length];
    audio.chimeIndex += 1;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = note;
    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(g);
    g.connect(audio.masterGain);
    osc.start(now);
    osc.stop(now + 2.4);
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    if (audio.started) {
      audio.masterGain.gain.setTargetAtTime(audio.muted ? 0 : 1, audio.context.currentTime, 0.1);
    }
    return audio.muted;
  }

  window.addEventListener('lullock-mute', toggleMute);

  return { start, update, chime, toggleMute, state: audio };
}
