// =============================================================================
// controls.js — tilting by dragging on the screen (finger or mouse), or by tilting the
// phone. game.js asks pointerTilt() how far to tilt. The arrow keys are handled in game.js.
// =============================================================================
'use strict';

const DRAG_FULL = 60;      // screen pixels of drag for full tilt
const DRAG_DEAD = 6;       // drags shorter than this don't count, so a tap does nothing
const DRAG_GRAB = 70;      // on the How-To screen a finger starts this close to the ball, so that
                           // dragging elsewhere still scrolls the page
const PHONE_FULL = 15;     // degrees of phone tilt for full tilt
const PHONE_DEAD = 1;      // degrees of phone tilt that don't count
const PHONE_START = 4;     // degrees of phone tilt that start the ball and the timer

let drag = null;           // { id, x, y, right, up }: where the drag started and how far it tilts
let phoneNow = null;       // the latest reading of the phone: { right, up } in degrees
let phoneLevel = null;     // the reading that counts as level (null = take the next one)

// How far to tilt, each way from -1 to 1.
function pointerTilt() {
  if (settings.controls === 'phone') {
    if (!phoneNow || !phoneLevel) return { right: 0, up: 0 };
    return limit(phoneNow.right - phoneLevel.right, phoneNow.up - phoneLevel.up, PHONE_DEAD, PHONE_FULL);
  }
  return drag ? { right: drag.right, up: drag.up } : { right: 0, up: 0 };
}

const isDragging = () => drag !== null;

// Turns a distance into a tilt: nothing below `dead`, all the way at `full`.
function limit(right, up, dead, full) {
  const far = Math.hypot(right, up);
  if (far <= dead) return { right: 0, up: 0 };
  const share = Math.min(1, (far - dead) / (full - dead)) / far;
  return { right: right * share, up: up * share };
}

// Forgets the drag, and takes the way the phone is held next as level. For a new try, and
// when the screen changes.
function releaseControls() {
  drag = null;
  phoneLevel = null;
}

const playScreen = () => scene === 'game' || scene === 'instructions';

window.addEventListener('pointerdown', (e) => {
  if (!playScreen() || drag || e.button !== 0 || e.target.closest('button, .card')) return;
  if (settings.controls === 'phone') {
    phoneLevel = null; // a tap re-centers
    return;
  }
  if (scene === 'instructions' && e.pointerType !== 'mouse') {
    const board = demoBoard.getBoundingClientRect();
    if (Math.hypot(e.clientX - board.left - ball.x * demo.scale, e.clientY - board.top - ball.y * demo.scale) > DRAG_GRAB) return;
  }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, right: 0, up: 0 };
  e.preventDefault();
});

window.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  let dx = e.clientX - drag.x;
  let dy = e.clientY - drag.y;
  // Past full tilt, the starting point follows along, so turning back responds right away.
  const far = Math.hypot(dx, dy);
  if (far > DRAG_FULL) {
    drag.x += dx * (1 - DRAG_FULL / far);
    drag.y += dy * (1 - DRAG_FULL / far);
    dx = e.clientX - drag.x;
    dy = e.clientY - drag.y;
  }
  Object.assign(drag, limit(dx, -dy, DRAG_DEAD, DRAG_FULL));
  if (drag.right || drag.up) beginPlay();
});

for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
}
window.addEventListener('blur', () => { drag = null; });

// Stops the page from scrolling under a drag that has started.
window.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });

// The phone's own directions are for holding it upright. Turned on its side, they swap.
window.addEventListener('deviceorientation', (e) => {
  if (e.beta === null || e.gamma === null) return;
  const turned = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  const a = turned * Math.PI / 180;
  const x = e.gamma;  // right edge down
  const y = -e.beta;  // top edge down
  phoneNow = { right: x * Math.cos(a) - y * Math.sin(a), up: x * Math.sin(a) + y * Math.cos(a) };
  if (settings.controls !== 'phone' || !playScreen()) return;
  if (!phoneLevel) phoneLevel = { ...phoneNow };
  if (Math.hypot(phoneNow.right - phoneLevel.right, phoneNow.up - phoneLevel.up) > PHONE_START) beginPlay();
});

// iPhones ask the player before sharing how the phone is tilted, and only after a tap.
let motionAllowed = false;
window.addEventListener('click', () => {
  if (settings.controls !== 'phone' || motionAllowed) return;
  const ask = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission;
  if (!ask) return;
  ask.call(DeviceOrientationEvent).then((answer) => {
    motionAllowed = answer === 'granted';
    if (!motionAllowed) changeSetting('controls', 'drag');
  }).catch(() => { /* asked again on the next tap */ });
});