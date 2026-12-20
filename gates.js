// =============================================================================
// gates.js — rotating wall sections and the pads that turn them (square levels with one layer).
//
// A section is an L or a T of walls that turns around a pivot on a grid point. Each has a color,
// and there are pads of the same color on the walls of some dead ends. Bumping into a pad turns
// every section of its color, and bumping into it again, after leaving the dead end, turns them
// back. Some levels have two colors.
//
// A level saves them as:
//   gates:   grid x,grid y,arms,quarter turns,color    (arms: the ways they point, from n e s w)
//   buttons: row,column,wall the pad is on (n e s w),color
// The level's own walls have nothing where a section's arms can be.
// =============================================================================
'use strict';

const GATE_COLORS = [
  { fill: '#ffc83d', edge: '#a96f00', dark: '#7a5000' }, // gold: round pivots and pad marks
  { fill: '#3ddc84', edge: '#11854a', dark: '#0a5c33' }, // green: square ones
];
const WAYS = 'nesw'; // clockwise, so a quarter turn moves each arm one on
const PAD_LENGTH = 34;   // how much of its wall a pad covers (the hallway is 40 wide)
const PAD_DEPTH = 5;     // how far it stands out from the wall
const GATE_TURN_TIME = 0.25; // seconds a section takes to swing round (on screen only)

// The ways a section's arms point, turned or not.
function gateArms(gate, turned) {
  return [...gate.arms].map((way) => WAYS[(WAYS.indexOf(way) + (turned ? gate.turn : 0)) % 4]);
}

// A copy of a maze with the sections' walls in it, for what's turned right now.
function mazeWithGates(maze, gates, flipped) {
  const copy = { ...maze, h: maze.h.map((row) => [...row]), v: maze.v.map((row) => [...row]) };
  for (const gate of gates) {
    const { gx, gy } = gate;
    const arms = gateArms(gate, flipped[gate.color]);
    copy.v[gy - 1][gx] = arms.includes('n');
    copy.v[gy][gx] = arms.includes('s');
    copy.h[gy][gx - 1] = arms.includes('w');
    copy.h[gy][gx] = arms.includes('e');
  }
  return copy;
}

// The pad of a button, in pixels: against one wall of its cell, whose middle is (x, y).
function padRect({ x, y, way }) {
  const face = CONFIG.cellSize / 2 - CONFIG.wallThickness / 2; // from the cell's middle to the wall
  const from = face - PAD_DEPTH;
  const half = PAD_LENGTH / 2;
  if (way === 'n') return { x: x - half, y: y - face, w: PAD_LENGTH, h: PAD_DEPTH };
  if (way === 's') return { x: x - half, y: y + from, w: PAD_LENGTH, h: PAD_DEPTH };
  if (way === 'w') return { x: x - face, y: y - half, w: PAD_DEPTH, h: PAD_LENGTH };
  return { x: x + from, y: y - half, w: PAD_DEPTH, h: PAD_LENGTH };
}

// Puts a level's sections and pads on a layer of the board (see buildBoard in game.js).
function buildGates(L, gates, buttons) {
  const s = CONFIG.cellSize;
  L.gates = gates.map((g) => ({ ...g, x: L.origin + g.gx * s, y: L.origin + g.gy * s, swing: 0 }));
  L.buttons = buttons.map((b) => {
    const button = { ...b, ...cellCenter(L.origin, b), down: false, presses: 0 };
    return { ...button, pad: padRect(button) };
  });
  L.flipped = [false, false];
}

// The walls of the sections and the pads, as the ball meets them.
function gateRects(L) {
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  return (L.gates || []).flatMap((g) => gateArms(g, L.flipped[g.color]).map((way) => ({
    n: { x: g.x - t / 2, y: g.y - s - t / 2, w: t, h: s + t },
    s: { x: g.x - t / 2, y: g.y - t / 2, w: t, h: s + t },
    w: { x: g.x - s - t / 2, y: g.y - t / 2, w: s + t, h: t },
    e: { x: g.x - t / 2, y: g.y - t / 2, w: s + t, h: t },
  }[way])))
    .concat((L.buttons || []).map((b) => b.pad))
    .map((rect) => ({ ...rect, gate: true })); // drawn here, not with the other walls
}

// Everything back as at the start.
function resetGates(L) {
  if (!L.gates) return;
  L.flipped = [false, false];
  for (const g of L.gates) g.swing = 0;
  for (const b of L.buttons) { b.down = false; b.presses = 0; }
}

// Called while the ball rolls: a pad it touches is pressed. It works again once the ball has
// left the pad's cell, so resting or rattling against it counts once.
function pressButtons() {
  const L = layers[layer];
  for (const b of L.buttons || []) {
    if (b.down) {
      // (`away` is further for a pad with no dead end around it: the How-To picture's.)
      if (Math.max(Math.abs(ball.x - b.x), Math.abs(ball.y - b.y)) > (b.away || CONFIG.cellSize / 2 + 4)) b.down = false;
      continue;
    }
    const { x, y, w, h } = b.pad;
    const gap = Math.hypot(ball.x - Math.max(x, Math.min(x + w, ball.x)), ball.y - Math.max(y, Math.min(y + h, ball.y)));
    if (gap > CONFIG.ballRadius + 0.5) continue;
    b.down = true;
    b.presses++;
    L.flipped[b.color] = !L.flipped[b.color];
    for (const g of L.gates) {
      if (g.color !== b.color) continue;
      const angle = (g.turn === 3 ? -1 : g.turn) * Math.PI / 2; // the short way round
      g.swing = L.flipped[b.color] ? -angle : angle;
    }
    L.walls = L.wholeWalls.concat(L.pins, gateRects(L));
    walls = L.walls;
    playSound('switch');
  }
}

function swingGates(L, dt) {
  for (const g of L.gates || []) {
    const step = dt * (Math.PI / 2) / GATE_TURN_TIME;
    g.swing = Math.sign(g.swing) * Math.max(0, Math.abs(g.swing) - step);
  }
}

// --- Drawing -------------------------------------------------------------------

function gateShape(color, x, y, r) {
  ctx.beginPath();
  if (color === 0) ctx.arc(x, y, r, 0, Math.PI * 2);
  else roundedRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, Math.min(2, r / 2));
}

// A pad is a flat bar along its wall, with marks in the same shape as its sections' pivots. It's
// pushed in while the ball is still in its cell.
function drawButtons(L) {
  for (const b of L.buttons || []) {
    const c = GATE_COLORS[b.color];
    let { x, y, w, h } = b.pad;
    if (b.down) { // pushed in: thinner, against its wall
      if (b.way === 'n') h -= 2;
      if (b.way === 's') { y += 2; h -= 2; }
      if (b.way === 'w') w -= 2;
      if (b.way === 'e') { x += 2; w -= 2; }
    }
    roundedRect(x, y, w, h, 2);
    ctx.fillStyle = c.fill;
    ctx.fill();
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = c.dark;
    for (const at of [-10, 0, 10]) {
      gateShape(b.color, x + w / 2 + (w > h ? at : 0), y + h / 2 + (w > h ? 0 : at), 1.6);
      ctx.fill();
    }
  }
}

function drawGates(L) {
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  for (const g of L.gates || []) {
    const c = GATE_COLORS[g.color];
    ctx.save();
    ctx.translate(g.x, g.y);
    const arms = gateArms(g, L.flipped[g.color]);
    const paint = (dx, dy, fill, edge) => {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(g.swing);
      for (const way of arms) {
        ctx.save();
        ctx.rotate(WAYS.indexOf(way) * Math.PI / 2); // 0 = pointing up
        roundedRect(-t / 2, -s - t / 2, t, s + t, 3);
        ctx.fillStyle = fill;
        ctx.fill();
        if (edge) {
          ctx.strokeStyle = edge;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    };
    paint(2, 3, L.colors.wallShadow);
    paint(0, 0, c.fill, c.edge);
    ctx.fillStyle = c.fill;
    gateShape(g.color, 0, 0, 8);
    ctx.fill();
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = c.dark;
    gateShape(g.color, 0, 0, 2.5);
    ctx.fill();
    ctx.restore();
  }
}
