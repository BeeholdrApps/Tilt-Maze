// =============================================================================
// rings.js — circle mazes: the rotating hallway and the sticky walls.
//
// Rotating hallway: one ring of the maze turns slowly, with the spokes in it and the circle
// wall around it (or, for the outermost ring, the circle wall inside it: the edge stays put). Its doorways sweep past the hallways outside, and the doorways into it from
// inside come round to different parts of it. A level saves it as world.spin = { ring, dir }.
//
// Sticky walls: patches on either side wall of a hallway. The patch drags on the ball, and a
// ball that stops there is held until you tilt away from it. Saved with the obstacles as
// { r, a1, a2 }: the wall's circle (in hallway widths from the middle) and the angles it's
// coated between. r is negative for a patch on the outward face of its circle.
// =============================================================================
'use strict';

const RINGS = {
  secondsPerTurn: 36, // how long the rotating hallway takes to go all the way round
  reach: 4,           // pixels from a sticky wall where it still takes hold
  pull: 220,          // how hard it holds a moving ball (full tilt pushes with about 450)
  hold: 320,          // and a ball that has stopped on it
  drag: 6,            // how much it slows a ball sliding along it (per second)
};

// The walls of a circle maze in two lots: the ones that stay, and the ones that turn with a ring.
function splitRingWalls(maze, ring) {
  const { grid } = maze;
  const turning = [];
  const staying = [];
  const outermost = ring === grid.size;
  for (let id = 0; id < grid.total; id++) {
    for (const n of CIRCLE.neighbourIds(maze, id)) {
      if (n < id) continue;
      const a = CIRCLE.cellAt(grid, id).ring;
      const b = CIRCLE.cellAt(grid, n).ring;
      const turns = outermost ? Math.min(a, b) >= ring - 1 && Math.max(a, b) === ring
        : Math.min(a, b) === ring && Math.max(a, b) <= ring + 1;
      (turns ? turning : staying).push(id + '-' + n);
    }
  }
  // wallsOf() only draws where there's no opening, so "opening" one lot leaves the other.
  const without = (keys) => CIRCLE.wallsOf({ ...maze, open: new Set([...maze.open, ...keys]) });
  const edge = CIRCLE.outerRadius(grid, grid.size);
  return {
    staying: without(turning),
    turning: without(staying).filter((w) => !(w.type === 'arc' && Math.abs(w.r - edge) < 1e-6)),
  };
}

// Sets up the rotating hallway on a layer whose walls are all in place. `spin` is { ring, dir }.
function buildSpin(L, spin) {
  const { grid } = L.maze;
  const s = CONFIG.cellSize;
  const split = splitRingWalls(L.maze, spin.ring);
  L.wholeWalls = L.toPixels(split.staying);
  const walls = L.toPixels(split.turning).map((w) => ({ ...w, spin: true }));
  L.spin = {
    ...spin,
    walls,
    rest: walls.map((w) => ({ ...w })),
    angle: 0,
    inner: CIRCLE.outerRadius(grid, spin.ring - 1) * s,
    outer: CIRCLE.outerRadius(grid, spin.ring) * s,
  };
}

function setSpin(L, angle) {
  const { spin, center } = L;
  spin.angle = angle;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const turn = (x, y) => [center.x + (x - center.x) * cos - (y - center.y) * sin,
    center.y + (x - center.x) * sin + (y - center.y) * cos];
  spin.walls.forEach((w, i) => {
    const r = spin.rest[i];
    if (w.arc) {
      w.a1 = r.a1 + angle;
      w.a2 = r.a2 + angle;
      return;
    }
    [w.x1, w.y1] = turn(r.x1, r.y1);
    [w.x2, w.y2] = turn(r.x2, r.y2);
  });
}

// It only turns while a game is going, so every game starts the same way.
function turnSpin(L, dt) {
  if (L.spin && (phase === 'playing' || phase === 'teleporting')) {
    setSpin(L, L.spin.angle + L.spin.dir * dt * Math.PI * 2 / RINGS.secondsPerTurn);
  }
}

function resetSpin(L) {
  if (L.spin) setSpin(L, 0);
}

function buildSticky(patches, center) {
  return (patches || []).map((p) => ({
    cx: center.x, cy: center.y, r: Math.abs(p.r) * CONFIG.cellSize, face: Math.sign(p.r), a1: p.a1, a2: p.a2,
  }));
}

// A squish as the ball lands on a patch, and more while it slides along it. `on` is whether
// it's touching now. Returns how loud, or 0 for silence (resting on it makes no noise).
function squishOf(p, on, ball) {
  const landed = on && !p.touching;
  p.touching = on;
  const speed = Math.hypot(ball.vx, ball.vy);
  const now = performance.now();
  if (!landed && !(on && speed > 40 && now >= p.again)) return 0;
  p.again = now + 400 + Math.random() * 500; // unevenly, or the repeats would sound like a beat
  return Math.min(1, 0.55 + speed / 300);
}

function applySticky(h) {
  for (const p of layers[layer].sticky || []) {
    const dx = ball.x - p.cx;
    const dy = ball.y - p.cy;
    const d = Math.hypot(dx, dy);
    const gap = p.face * (p.r - d) - CONFIG.wallThickness / 2 - CONFIG.ballRadius; // 0 = touching
    const along = ((Math.atan2(dy, dx) - p.a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const on = gap <= RINGS.reach && gap >= -4 && along <= p.a2 - p.a1;
    const loud = squishOf(p, on, ball);
    if (loud) playSound('squish', loud);
    if (!on) continue;
    const ux = p.face * dx / d; // towards the wall
    const uy = p.face * dy / d;
    let into = ball.vx * ux + ball.vy * uy;
    let side = ball.vy * ux - ball.vx * uy;
    const stopped = Math.hypot(ball.vx, ball.vy) < CONFIG.restingSpeed * 1.5;
    if (into > 0) into *= Math.max(0, 1 - 20 * h); // no bouncing off it
    into += (stopped ? RINGS.hold : RINGS.pull) * obstacleStrength() * h;
    side *= Math.max(0, 1 - RINGS.drag * obstacleStrength() * h);
    ball.vx = into * ux - side * uy;
    ball.vy = into * uy + side * ux;
  }
}

// The floor of the rotating hallway: a shade darker, with arrows going round with it.
function drawSpinFloor(L) {
  if (!L.spin) return;
  const { spin, center } = L;
  ctx.beginPath();
  ctx.arc(center.x, center.y, spin.outer, 0, Math.PI * 2);
  ctx.arc(center.x, center.y, spin.inner, 0, Math.PI * 2, true);
  ctx.fillStyle = 'rgba(20, 0, 25, 0.22)';
  ctx.fill();
  const r = (spin.inner + spin.outer) / 2;
  const half = 5 / r;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = spin.angle + i * Math.PI / 4;
    const at = (angle, radius) => [center.x + radius * Math.cos(angle), center.y + radius * Math.sin(angle)];
    ctx.beginPath();
    ctx.moveTo(...at(a - spin.dir * half, r - 5));
    ctx.lineTo(...at(a + spin.dir * half, r));
    ctx.lineTo(...at(a - spin.dir * half, r + 5));
    ctx.stroke();
  }
}

// Sticky walls: a purple coating along the inside of the wall, with drips.
function drawSticky(L) {
  ctx.lineCap = 'round';
  for (const p of L.sticky || []) {
    const r = p.r - p.face * (CONFIG.wallThickness / 2 + 1);
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, r, p.a1, p.a2);
    ctx.strokeStyle = '#8e4fd6';
    ctx.lineWidth = 5;
    ctx.stroke();
    const drips = Math.max(2, Math.round((p.a2 - p.a1) * r / 16));
    ctx.fillStyle = '#8e4fd6';
    for (let i = 0; i < drips; i++) {
      const a = p.a1 + (i + 0.5) * (p.a2 - p.a1) / drips;
      const size = i % 2 ? 2.5 : 3.5;
      ctx.beginPath();
      ctx.arc(p.cx + (r - p.face * 3) * Math.cos(a), p.cy + (r - p.face * 3) * Math.sin(a), size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, r, p.a1, p.a2);
    ctx.strokeStyle = 'rgba(235, 215, 255, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

// Sticky strings: once the ball touches a patch, gooey strands join them. They drag along as it
// rolls, thin out as it's tilted away, and snap if it gets far enough. `context` and `ball` are
// given, so the title screen's demo can use this too.
const STRINGS = {
  snap: 20,   // pixels between the wall and the ball where the strands break
  drag: 12,   // pixels the strands' feet can trail behind the ball
  feet: [-17, -9, 9, 17], // where each strand holds the wall, in pixels along it from the middle
};

function drawStickyStrings(context, patches, ball, radius) {
  for (const p of patches || []) {
    const dx = ball.x - p.cx;
    const dy = ball.y - p.cy;
    const d = Math.hypot(dx, dy);
    const gap = p.face * (p.r - d) - CONFIG.wallThickness / 2 - radius; // 0 = touching
    const angle = Math.atan2(dy, dx);
    const along = ((angle - p.a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const on = along <= p.a2 - p.a1;
    if (on && gap <= RINGS.reach && gap >= -4 && p.held === undefined) p.held = along;
    if (p.held === undefined) continue;
    const wallR = p.r - p.face * (CONFIG.wallThickness / 2 + 1);
    // The feet follow the ball along the wall, but stay on the coating.
    const slack = STRINGS.drag / wallR;
    const toBall = Math.atan2(Math.sin(angle - p.a1 - p.held), Math.cos(angle - p.a1 - p.held));
    if (Math.abs(toBall) > slack) p.held += toBall - Math.sign(toBall) * slack;
    p.held = Math.max(0, Math.min(p.a2 - p.a1, p.held));
    const foot = p.a1 + p.held;
    const off = Math.abs(Math.atan2(Math.sin(angle - foot), Math.cos(angle - foot))) * wallR;
    const stretch = Math.max(0, gap, off - STRINGS.drag);
    if (gap < -4 || stretch > STRINGS.snap) { delete p.held; continue; } // snapped
    const thin = 1 - stretch / STRINGS.snap;

    const towardWall = angle + (p.face > 0 ? 0 : Math.PI);
    context.lineCap = 'round';
    for (const offset of STRINGS.feet) {
      const a = Math.max(p.a1, Math.min(p.a2, foot + offset / wallR));
      const x1 = p.cx + wallR * Math.cos(a);
      const y1 = p.cy + wallR * Math.sin(a);
      // Onto the ball, round the side nearest this strand's foot.
      const side = towardWall + p.face * Math.sign(offset) * (Math.abs(offset) > 12 ? 1.7 : 0.8);
      const x2 = ball.x + radius * 0.85 * Math.cos(side);
      const y2 = ball.y + radius * 0.85 * Math.sin(side);
      // Sagging in toward the middle, more the more it's stretched
      const mx = (x1 + x2) / 2 + (ball.x - (x1 + x2) / 2) * 0.3 * (1 - thin);
      const my = (y1 + y2) / 2 + (ball.y - (y1 + y2) / 2) * 0.3 * (1 - thin);
      context.beginPath();
      context.moveTo(x1, y1);
      context.quadraticCurveTo(mx, my, x2, y2);
      context.strokeStyle = '#8e4fd6';
      context.lineWidth = 1 + 2.2 * thin;
      context.stroke();
      context.strokeStyle = 'rgba(235, 215, 255, 0.75)';
      context.lineWidth = 0.4 + 0.6 * thin;
      context.stroke();
      context.fillStyle = '#8e4fd6';
      for (const [x, y, r] of [[x1, y1, 2.6], [x2, y2, 1 + 1.4 * thin]]) {
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.lineCap = 'butt';
  }
}
