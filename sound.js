// =============================================================================
// sound.js — the sound effects. They're made by the browser as the game runs, so there are
// no sound files. The game calls playSound('name'), and the Sound setting switches them off.
// =============================================================================
'use strict';

const SOUND_VOLUME = 0.5; // of all the sounds together (0 to 1)

// Each sound is a few short notes. `from` and `to` are the pitch in Hz at the start and end
// (or, for `noise`, the pitch the hiss is filtered around). `at` is when it starts and `time`
// how long it lasts, in seconds. `gap` is the shortest time before the same sound plays again,
// so a ball rattling against something doesn't buzz.
const SOUNDS = {
  wall:     { gap: 0.07, notes: [{ type: 'triangle', from: 260, to: 120, time: 0.06, volume: 0.5 }] },
  bump:     { gap: 0.12, notes: [{ type: 'sine', from: 130, to: 70, time: 0.12, volume: 0.8 }] },
  pit:      { gap: 0.3, notes: [{ type: 'sine', from: 240, to: 90, time: 0.18, volume: 0.6 }] },
  // Wet and soft, for sticky walls: a slow hiss with a few little bubbles rising in it
  squish:   { gap: 0.24, notes: [
    { type: 'noise', from: 700, to: 450, time: 0.26, attack: 0.07, q: 5, volume: 0.9 },
    ...[[0, 300, 800], [0.045, 520, 1300], [0.08, 260, 700], [0.13, 600, 1500], [0.18, 340, 950]].map(([at, from, to]) => (
      { type: 'sine', from, to, at, time: 0.045, attack: 0.02, volume: 0.28 })),
  ] },
  bumper:   { gap: 0.06, notes: [
    { type: 'square', from: 620, to: 930, time: 0.07, volume: 0.3 },
    { type: 'sine', from: 180, to: 90, time: 0.1, volume: 0.6 },
  ] },
  flap:     { gap: 0.25, notes: [{ type: 'triangle', from: 420, to: 640, time: 0.09, volume: 0.35 }] },
  turnstile: { gap: 0.3, notes: [0, 0.11, 0.22].map((at) => (
    { type: 'square', from: 300, to: 220, at, time: 0.05, volume: 0.3 })) },
  drop:     { gap: 0.2, notes: [{ type: 'sine', from: 520, to: 130, time: 0.4, volume: 0.6 }] },
  lift:     { gap: 0.2, notes: [{ type: 'sine', from: 220, to: 880, time: 0.4, volume: 0.45 }] },
  powerUp:  { gap: 0.1, notes: [330, 440, 554, 660].map((f, i) => (
    { type: 'square', from: f, to: f, at: i * 0.06, time: 0.1, volume: 0.25 })) },
  switch:   { gap: 0.2, notes: [
    { type: 'square', from: 180, to: 180, time: 0.05, volume: 0.3 },
    { type: 'noise', from: 1400, to: 500, at: 0.04, time: 0.2, volume: 0.5 }] },
  crack:    { gap: 0.08, notes: [{ type: 'noise', from: 2600, to: 1200, time: 0.12, volume: 0.6 }] },
  smashPin: { gap: 0.05, notes: [{ type: 'noise', from: 3500, to: 2000, time: 0.08, volume: 0.6 }] },
  smashWall: { gap: 0.08, notes: [
    { type: 'noise', from: 900, to: 200, time: 0.3, volume: 1 },
    { type: 'sine', from: 110, to: 50, time: 0.25, volume: 0.8 },
  ] },
  win:      { gap: 0.5, notes: [523, 659, 784, 1047].map((f, i) => (
    { type: 'triangle', from: f, to: f, at: i * 0.11, time: i === 3 ? 0.45 : 0.14, volume: 0.6 })) },
};

let audio = null;        // set up on the first key press or click: browsers allow no sound before that
let noiseBuffer = null;  // one second of hiss, for the crunching sounds
const lastPlayed = {};

function unlockSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (audio.state === 'suspended') audio.resume();
}
window.addEventListener('keydown', unlockSound, true);
window.addEventListener('pointerdown', unlockSound, true);
window.addEventListener('touchend', unlockSound, true); // iPhones only allow sound after this

// `loudness` (0 to 1) makes a soft knock quieter than a hard one.
function playSound(name, loudness = 1) {
  if (!audio || audio.state !== 'running' || settings.sound === 'off') return;
  const sound = SOUNDS[name];
  const now = audio.currentTime;
  if (now - (lastPlayed[name] ?? -Infinity) < sound.gap) return;
  lastPlayed[name] = now;

  for (const note of sound.notes) {
    const start = now + (note.at || 0);
    const end = start + note.time;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, note.volume * loudness * SOUND_VOLUME), start + (note.attack || 0.008));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(audio.destination);

    let source, pitch;
    if (note.type === 'noise') {
      source = audio.createBufferSource();
      source.buffer = noiseBuffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = note.q || 1; // higher = a narrower band, which sounds wet as it sweeps
      pitch = filter.frequency;
      source.connect(filter);
      filter.connect(gain);
    } else {
      source = audio.createOscillator();
      source.type = note.type;
      pitch = source.frequency;
      source.connect(gain);
    }
    pitch.setValueAtTime(note.from, start);
    pitch.exponentialRampToValueAtTime(note.to, end);
    source.start(start);
    source.stop(end);
  }
}
