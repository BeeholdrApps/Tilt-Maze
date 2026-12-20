// =============================================================================
// triangle-obstacles.js — what the triangle mazes have: pinball bumpers and one-way flaps.
//
// Bumpers: round posts against a wall that kick the ball away. They stand where the other
// shapes would have a pin or a bump, and a Wrecking Ball smashes them.
//
// Movable walls (every other level with one layer): a wall on a hinge that swings between two
// places, with a peg at each so it only goes one way from there. Push it from outside and it
// swings over, shutting one path and opening another; go round to it and you can push it back.
// Wherever you leave them, the goal can still be reached.
// =============================================================================
'use strict';

const BUMPER_RADIUS = 6.5; // pixels. It reaches as far from its wall as a pin does
const BUMPER_KICK = 170;   // the least speed a bumper sends the ball off with (pixels a second)

// The bumpers of a triangle layer. There are as many as the pins and bumps placed for it, but
// they stand along the way to the goal, spread from one end of it to the other, so that they're
// in the player's way. `o` is where the maze's units start (see buildShapeObstacles in game.js).
const BUMPER_APART = 1.6; // the least room between two, in hallway widths

function buildBumpers(world, index, o) {
  const s = CONFIG.cellSize;
  const out = CONFIG.wallThickness / 2 + BUMPER_RADIUS - 1; // from the wall's middle line
  return bumperSpots(world, index).map((p) => {
    const x = o.x + p.x * s + p.nx * out;
    const y = o.y + p.y * s + p.ny * out;
    // A wall piece of almost no length, so the game treats it as a round pin.
    return { x1: x, y1: y, x2: x + 0.01, y2: y, half: BUMPER_RADIUS, pin: true, bumper: true, smashed: false, hit: -1e9 };
  });
}

// The cells of one layer that the shortest way to the goal goes through, in order.
function wayThrough(world, index) {
  // With movable walls (one layer only), going round them.
  if (world.flaps && world.flaps.length) return tryFlaps(world.mazes[0], world.start, world.goal, world.flaps).path;
  const first = world.mazes[0].links.length; // cells of layer 2 are numbered after these
  const came = new Map([[world.start, null]]);
  const queue = [world.start];
  for (let q = 0; q < queue.length && !came.has(world.goal); q++) {
    const at = queue[q];
    const layer = at < first ? 0 : 1;
    const cell = at - layer * first;
    const next = world.mazes[layer].links[cell].map((n) => n + layer * first);
    for (const p of world.portals || []) { // down a hole, or back up the ramp
      if (layer === 0 && p.cell1 === cell) next.push(p.cell2 + first);
      if (layer === 1 && p.cell2 === cell) next.push(p.cell1);
    }
    for (const n of next) if (!came.has(n)) { came.set(n, at); queue.push(n); }
  }
  const way = [];
  for (let at = world.goal; at !== null && at !== undefined; at = came.get(at)) {
    if ((at < first ? 0 : 1) === index) way.unshift(at - index * first);
  }
  return way;
}

// Where they go, in hallway widths.
function bumperSpots(world, index) {
  const maze = world.mazes[index];
  const count = world.obstacles[index].pins.length + world.obstacles[index].bumps.length;
  const flaps = index === 0 && world.flaps ? world.flaps : [];
  const route = wayThrough(world, index);
  const along = new Map(route.map((id, i) => [id, i]));
  // Kept clear: the start, the goal, holes, power-ups and the movable walls' cells.
  const clear = new Set([
    ...(index === 0 ? [world.start, world.goal] : []),
    ...(world.portals || []).map((p) => (index === 0 ? p.cell1 : p.cell2)),
    ...(world.powerUps || []).filter((p) => p.layer === index).map((p) => p.id),
    ...flaps.flatMap((f) => [f.a, f.b, f.d]),
  ]);
  const spots = TRIANGLE.hallways(maze, index).runs
    .flatMap((run) => run.pinSpots)
    .filter((p) => p.ok && !p.cells.some((id) => clear.has(id)))
    .map((p) => {
      const on = p.cells.filter((id) => along.has(id));
      // How far along the way it is, and how surely the ball goes past it.
      return { p, on: new Set(on).size, at: on.length ? on.reduce((sum, id) => sum + along.get(id), 0) / on.length : -1 };
    });
  const chosen = [];
  const gates = world.noTurnstiles ? [] : turnstileSpots(world, index); // and well clear of the turnstiles
  const free = (p) => chosen.concat(gates).every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= BUMPER_APART);
  const take = (list, target) => {
    let best = null;
    for (const c of list) {
      if (!free(c.p)) continue;
      const score = (target === null ? 0 : Math.abs(c.at - target)) - c.on * 2;
      if (!best || score < best.score) best = { p: c.p, score };
    }
    if (best) chosen.push(best.p);
  };
  // One in each equal share of the way, then more wherever there's still room on it.
  const onWay = spots.filter((c) => c.on);
  for (let i = 0; i < count; i++) take(onWay, (route.length - 1) * (i + 0.5) / count);
  while (chosen.length < count) {
    const before = chosen.length;
    take(onWay, null);
    if (chosen.length === before) break;
  }
  return chosen;
}

// Called by resolveCollisions when the ball hits one: off it goes.
function kickBall(w, nx, ny) {
  const into = ball.vx * nx + ball.vy * ny;
  if (into > 0) return;
  const away = Math.max(BUMPER_KICK, -into);
  ball.vx += (away - into) * nx;
  ball.vy += (away - into) * ny;
  w.hit = performance.now();
  playSound('bumper');
}

// --- Movable walls -----------------------------------------------------------------
// A movable wall is { a, b, d }, three cells: it starts between a and b, and swings round
// into b, to between b and d. A push from a swings it that way, and a push from d back again.

const TURN_TIME = 0.22; // seconds it takes to swing over (on screen only)

// How far the goal is, the way there, and how often it pushes each of the walls in `flaps`.
// A state is a cell together with which walls have been pushed over. safe() tells whether the
// goal can still be reached from every state that can be got into.
function tryFlaps(maze, start, goal, flaps) {
  const cells = maze.links.length;
  const passage = new Map(); // u * cells + v -> what a movable wall does there
  flaps.forEach(({ a, b, d }, i) => {
    // first: the wall is here to start with. push: from this side it swings out of the way.
    passage.set(a * cells + b, { i, first: true, push: true });
    passage.set(b * cells + a, { i, first: true, push: false });
    passage.set(d * cells + b, { i, first: false, push: true });
    passage.set(b * cells + d, { i, first: false, push: false });
  });
  const states = cells << flaps.length;
  const steps = new Int32Array(states).fill(-1);
  const came = new Int32Array(states);
  const from = [];
  const to = [];
  steps[start] = 0;
  const queue = [start];
  let end = -1;
  for (let q = 0; q < queue.length; q++) {
    const state = queue[q];
    const cell = state % cells;
    const mask = (state - cell) / cells;
    if (cell === goal) { if (end < 0) end = state; continue; }
    for (const next of maze.links[cell]) {
      let after = mask;
      const w = passage.get(cell * cells + next);
      // Is the wall in this gap right now?
      if (w && w.first === !(mask & (1 << w.i))) {
        if (!w.push) continue; // the peg holds it from this side
        after = mask ^ (1 << w.i);
      }
      const s = after * cells + next;
      from.push(state);
      to.push(s);
      if (steps[s] < 0) { steps[s] = steps[state] + 1; came[s] = state; queue.push(s); }
    }
  }
  const pushes = flaps.map(() => 0);
  const path = [];
  let at = -1; // how many steps along the way the first push comes
  for (let x = end; x >= 0; x = x === start ? -1 : came[x]) {
    path.unshift(x % cells);
    if (x === start) break;
    const moved = Math.floor(x / cells) ^ Math.floor(came[x] / cells);
    if (moved) { pushes[Math.log2(moved)]++; at = steps[x]; }
  }
  const safe = () => {
    const back = new Map();
    for (let k = 0; k < to.length; k++) {
      const list = back.get(to[k]);
      if (list) list.push(from[k]); else back.set(to[k], [from[k]]);
    }
    const good = new Set(queue.filter((s) => s % cells === goal));
    for (const s of good) for (const p of back.get(s) || []) good.add(p);
    return good.size === queue.length;
  };
  return { solution: end < 0 ? Infinity : steps[end], pushes, at, path, safe };
}

// Picks the movable walls of a level, the same ones every time, and opens the gaps they need.
// Every wall has to matter: the shortest way to the goal pushes it, and would be shorter
// without it. It's never quicker than the level was without any of this.
function addFlaps(world) {
  const maze = world.mazes[0];
  const { size } = maze;
  const cells = maze.links.length;
  const { start, goal } = world;
  const piece = (u, v) => TRIANGLE.wallPiece(maze, 0, u, v);
  const linked = (u, v) => maze.links[u].includes(v);
  const link = ([u, v]) => { maze.links[u].push(v); maze.links[v].push(u); };
  const unlink = ([u, v]) => { maze.links[u].splice(maze.links[u].indexOf(v), 1); maze.links[v].splice(maze.links[v].indexOf(u), 1); };
  const original = tryFlaps(maze, start, goal, []).solution;
  const fromStart = new Array(cells).fill(Infinity);
  fromStart[start] = 0;
  const reach = [start];
  for (const c of reach) for (const n of maze.links[c]) if (fromStart[n] === Infinity) { fromStart[n] = fromStart[c] + 1; reach.push(n); }

  // Walls that could be opened to give another way round, without leaving an empty room.
  const shut = [];
  for (let u = 0; u < cells; u++) {
    for (const v of TRIANGLE.neighbourIds(maze, u)) if (v > u && !linked(u, v)) shut.push([u, v]);
  }
  const ends = (p) => [[p.x1, p.y1], [p.x2, p.y2]];
  const corner = ([x, y]) => x.toFixed(2) + ',' + y.toFixed(2);
  const side = 2 / Math.sqrt(3);
  const onEdge = ([x, y]) => Math.abs(y - size) < 0.01 || Math.abs(Math.abs(x) - y * side / 2) < 0.01;
  const wallsAt = new Map(); // corner -> the walls that end there
  for (const [u, v] of shut) {
    for (const e of ends(piece(u, v))) {
      const list = wallsAt.get(corner(e));
      if (list) list.push([u, v]); else wallsAt.set(corner(e), [[u, v]]);
    }
  }
  const openable = ([u, v]) => !linked(u, v) && ends(piece(u, v)).every((e) =>
    onEdge(e) || wallsAt.get(corner(e)).filter(([p, q]) => !linked(p, q)).length >= 2);
  const extras = shut.filter(openable)
    .sort((f, g) => Math.abs(fromStart[g[0]] - fromStart[g[1]]) - Math.abs(fromStart[f[0]] - fromStart[f[1]]) || f[0] - g[0] || f[1] - g[1])
    .slice(0, size <= 6 ? 30 : 16);

  // Adds walls one at a time, keeping the few best sets found so far. `near` is how close to the
  // start a wall may be, `quicker` how many steps the level may lose, `gaps` what to try opening, and
  // `least` how many steps each wall has to add. `suits` can turn a place down (null) or favor it.
  const search = (near, quicker, gaps, least = 3, suits = () => 0) => {
    const wanted = size <= 6 ? 1 : 2;
    let sets = [{ flaps: [], opened: [] }];
    for (let k = 0; k < wanted; k++) {
      const found = [];
      const keep = k < wanted - 1 ? 3 : 1;
      const worst = () => (found.length < keep ? -Infinity : found[found.length - 1].score);
      for (const set of sets) {
        set.opened.forEach(link);
        const taken = new Set(set.flaps.flatMap((f) => [f.a, f.b, f.d]));
        for (const gap of gaps) {
          const fresh = gap.filter((g) => !linked(...g));
          if (fresh.length < gap.length || !fresh.every(openable)) continue;
          fresh.forEach(link);
          const opened = set.opened.concat(fresh);
          for (let b = 0; b < cells; b++) {
            if (taken.has(b) || b === goal || !(fromStart[b] >= near)) continue;
            for (const a of maze.links[b]) {
              for (const d of maze.links[b]) {
                if (a === d || taken.has(a) || taken.has(d)) continue;
                const flaps = set.flaps.concat({ a, b, d });
                const r = tryFlaps(maze, start, goal, flaps);
                if (r.solution === Infinity || r.solution < original - quicker || r.pushes.some((n) => !n)) continue;
                const favor = suits(r, b);
                if (favor === null) continue;
                const rough = r.pushes.reduce((sum, n) => sum + n, 0) * 8 + Math.min(r.solution - original, 30) - opened.length * 2 + favor;
                if (rough + 30 <= worst()) continue;
                // What each wall adds to the way there.
                const adds = flaps.map((f, i) => r.solution - tryFlaps(maze, start, goal, flaps.filter((g, j) => j !== i)).solution);
                if (adds.some((n) => !(n >= least))) continue;
                const score = rough + Math.min(adds.reduce((sum, n) => sum + Math.min(n, 20), 0), 30);
                if (score <= worst() || !r.safe()) continue;
                found.push({ flaps, opened, score });
                found.sort((p, q) => q.score - p.score);
                found.length = Math.min(found.length, keep);
              }
            }
          }
          fresh.forEach(unlink);
        }
        set.opened.forEach(unlink);
      }
      if (!found.length) break;
      sets = found;
    }
    return sets[0].flaps.length === wanted ? sets[0] : null;
  };
  const singles = [[], ...extras.map((e) => [e])];
  const pairs = () => extras.flatMap((e, i) => extras.slice(i + 1).map((f) => [e, f]));
  // A wall near the start is just a door to walk through. So the first push has to come part of
  // the way along (between `from` and `to`), the wall has to be at least `far` from the start
  // (as a share of the maze's height), and there have to be `forks` places to choose a way first.
  const where = (r) => r.at / r.solution;
  const midway = (from, to, far, forks) => (r, b) => {
    const here = TRIANGLE.middleOf(maze, 0, b);
    const there = TRIANGLE.middleOf(maze, 0, start);
    const away = Math.hypot(here.x - there.x, here.y - there.y) / size;
    const choices = r.path.slice(1, r.at).filter((c) => maze.links[c].length > 2).length;
    if (where(r) < from || where(r) > to || away < far || choices < forks) return null;
    return Math.min(choices, 3) * 5 + away * 10 - Math.abs(where(r) - 0.55) * 20;
  };
  const any = () => singles.concat(pairs());
  // The strictest rules first; some mazes only manage the looser ones, or need two gaps opened.
  const small = size <= 6;
  const best = (small
    ? search(2, 2, any(), 2, midway(0.35, 0.8, 0.4, 1)) || search(2, 8, any(), 2, midway(0.25, 0.85, 0.3, 0))
    : search(3, 0, singles, 3, midway(0.25, 0.8, 0.35, 1)) || search(3, 0, any(), 3, midway(0.2, 0.85, 0.35, 1))
      || search(2, 8, any(), 2, midway(0.15, 0.85, 0.3, 0))) ||
    search(3, 0, singles) || search(3, 0, pairs()) || search(2, 8, pairs(), 2) || { flaps: [], opened: [] };
  best.opened.forEach(link);
  maze.open = new Set(maze.links.flatMap((list, u) => list.filter((v) => v > u).map((v) => u + '-' + v)));
  maze.walls = TRIANGLE.wallsOf(maze);
  world.flaps = best.flaps;
}

// The movable walls of a layer, in pixels, to go in with its walls.
function buildFlaps(maze, flaps, o) {
  const s = CONFIG.cellSize;
  const px = (x, y) => ({ x: o.x + x * s, y: o.y + y * s });
  return flaps.map(({ a, b, d }) => {
    const p = TRIANGLE.wallPiece(maze, 0, a, b);
    const q = TRIANGLE.wallPiece(maze, 0, b, d);
    const points = (w) => [[w.x1, w.y1], [w.x2, w.y2]];
    const same = ([x, y], [u, v]) => Math.hypot(x - u, y - v) < 0.01;
    const hinge = points(p).find((e) => points(q).some((g) => same(e, g)));
    const h = px(...hinge);
    const from = px(...points(p).find((e) => !same(e, hinge)));
    const to = px(...points(q).find((e) => !same(e, hinge)));
    const m = TRIANGLE.middleOf(maze, 0, b);
    const mid = px(m.x, m.y);
    // Which way is "into cell b" from where the wall starts
    const len = Math.hypot(from.x - h.x, from.y - h.y);
    let nx = -(from.y - h.y) / len;
    let ny = (from.x - h.x) / len;
    if ((mid.x - h.x) * nx + (mid.y - h.y) * ny < 0) { nx = -nx; ny = -ny; }
    // The same for where it swings to
    let mx = -(to.y - h.y) / len;
    let my = (to.x - h.x) / len;
    if ((mid.x - h.x) * mx + (mid.y - h.y) * my < 0) { mx = -mx; my = -my; }
    const into = [{ x: nx, y: ny }, { x: mx, y: my }]; // into cell b, from each place
    return { x1: h.x, y1: h.y, x2: from.x, y2: from.y, from, to, into, mid, flap: true, over: 0, pushed: 0 };
  });
}

// Called for a movable wall the ball is near: a push from outside cell b swings it to its
// other place. It's solid either way, so this only moves it.
function pushFlap(w) {
  const now = performance.now();
  if (now - w.pushed < 300) return; // still swinging
  const wx = w.x2 - w.x1;
  const wy = w.y2 - w.y1;
  const t = Math.max(0, Math.min(1, ((ball.x - w.x1) * wx + (ball.y - w.y1) * wy) / (wx * wx + wy * wy)));
  const far = Math.hypot(ball.x - w.x1 - t * wx, ball.y - w.y1 - t * wy);
  if (far >= CONFIG.ballRadius + CONFIG.wallThickness / 2) return;
  const n = w.into[w.over];
  if ((ball.x - w.x1) * n.x + (ball.y - w.y1) * n.y >= 0 || ball.vx * n.x + ball.vy * n.y < 15) return;
  w.pushed = now;
  w.over = 1 - w.over;
  const end = w.over ? w.to : w.from;
  w.x2 = end.x;
  w.y2 = end.y;
  ball.vx *= 0.8; // it takes a push
  ball.vy *= 0.8;
  playSound('flap');
}

// Back as at the start.
function resetFlaps(L) {
  for (const w of L.walls) {
    if (w.flap) { w.over = 0; w.pushed = 0; w.x2 = w.from.x; w.y2 = w.from.y; }
    if (w.turnstile) { w.angle = 0; w.charge = 0; w.turning = null; }
  }
}
// --- Turnstiles --------------------------------------------------------------------
// A three-armed gate across a hallway, on the way to the goal. Its hub blocks the middle: the
// ball only gets by along one of the walls, by running into the arm there at some speed, or
// leaning on it with a good tilt for a moment. It turns a third of the way round, one way for
// one wall and the other way for the other, and lets the ball through. It works from both sides.

const TURNSTILE = {
  arm: 17,       // pixels from the hub to the tip of an arm
  half: 7,       // half the thickness of the barrier the ball meets
  edge: 6,       // the ball's middle must be this far from the hallway's middle, toward a wall
  speed: 110,    // running into it this fast turns it at once
  lean: 220,     // slower, the tilt has to push at least this hard (full tilt: about 450)
  hold: 0.25,    // for this many seconds
  time: 0.35,    // seconds it takes to turn and let the ball through
  out: 60,       // speed the ball comes out with
};

// Where they go: { x, y } in hallway widths and the two ends of the gap, on the way to the goal
// and spread along it. Only in a straight hallway, walled on both sides, so there's no way past.
function turnstileSpots(world, index) {
  const maze = world.mazes[index];
  const route = wayThrough(world, index);
  const flaps = index === 0 && world.flaps ? world.flaps : [];
  const clear = new Set([
    ...(index === 0 ? [world.start, world.goal] : []),
    ...(world.portals || []).map((p) => (index === 0 ? p.cell1 : p.cell2)),
    ...(world.powerUps || []).filter((p) => p.layer === index).map((p) => p.id),
    ...flaps.flatMap((f) => [f.a, f.b, f.d]),
  ]);
  const step = new Map(); // 'a-b' -> how far along the way that opening is
  for (let i = 1; i < route.length; i++) {
    step.set(route[i - 1] + '-' + route[i], i);
    step.set(route[i] + '-' + route[i - 1], i);
  }
  const spots = [];
  for (const run of TRIANGLE.hallways(maze, index).runs) {
    run.gaps.forEach((g, j) => {
      const a = run.cells[j];
      const b = run.cells[j + 1];
      if (g.bumpOk === false || !step.has(a + '-' + b) || clear.has(a) || clear.has(b)) return;
      const [p, q] = g.ends;
      spots.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, ends: g.ends, at: step.get(a + '-' + b) });
    });
  }
  const count = maze.size <= 6 ? 1 : maze.size <= 8 ? 2 : 3;
  const chosen = [];
  for (let i = 0; i < count; i++) {
    const target = (route.length - 1) * (i + 1) / (count + 1);
    const free = spots.filter((s) => chosen.every((c) => Math.hypot(c.x - s.x, c.y - s.y) >= 2));
    free.sort((s, t) => Math.abs(s.at - target) - Math.abs(t.at - target) || s.at - t.at);
    if (free.length) chosen.push(free[0]);
  }
  return chosen;
}

// One turnstile as a piece of wall, from (x1, y1) to (x2, y2) across the hallway.
function turnstile(x1, y1, x2, y2) {
  return { x1, y1, x2, y2, half: TURNSTILE.half, turnstile: true, angle: 0, charge: 0, turning: null };
}

function buildTurnstiles(world, index, o) {
  const s = CONFIG.cellSize;
  return turnstileSpots(world, index).map(({ ends: [a, b] }) =>
    turnstile(o.x + a.x * s, o.y + a.y * s, o.x + b.x * s, o.y + b.y * s));
}

// Called while the ball rolls (see updateBall): pushes on the turnstiles, and carries the ball
// through one that's turning. The title screen's triangle demo passes its own ball and walls.
function applyTurnstiles(h, list = walls, b = ball, held = tilt, sound = playSound) {
  for (const w of list) {
    if (!w.turnstile) continue;
    const length = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
    const ax = (w.x2 - w.x1) / length; // across the hallway
    const ay = (w.y2 - w.y1) / length;
    const mx = (w.x1 + w.x2) / 2;
    const my = (w.y1 + w.y2) / 2;
    const across = (b.x - mx) * ax + (b.y - my) * ay;
    const through = (b.x - mx) * -ay + (b.y - my) * ax; // which side of it, and how far
    const turn = w.turning;
    if (turn) {
      turn.t += h;
      const k = Math.min(1, turn.t / TURNSTILE.time);
      const far = turn.from + (turn.to - turn.from) * k;
      b.x = mx + ax * turn.across - ay * far;
      b.y = my + ay * turn.across + ax * far;
      b.vx = b.vy = 0;
      w.angle = turn.angle + turn.spin * k * Math.PI * 2 / 3;
      if (k === 1) {
        const way = Math.sign(turn.to);
        b.vx = -ay * way * TURNSTILE.out;
        b.vy = ax * way * TURNSTILE.out;
        w.turning = null;
      }
      continue;
    }
    const reach = CONFIG.ballRadius + w.half;
    if (Math.abs(through) > reach + 2 || Math.abs(across) > length / 2) { w.charge = 0; continue; }
    const side = Math.sign(through) || 1;
    const toward = -side * (b.vx * -ay + b.vy * ax); // speed into it
    if (Math.abs(across) < TURNSTILE.edge) { w.charge = 0; continue; } // up against the hub
    const g = CONFIG.gravity * Math.PI / 180;
    const lean = -side * (g * held.y * -ay - g * held.x * ax);
    w.charge = lean >= TURNSTILE.lean ? w.charge + h : 0;
    if (toward < TURNSTILE.speed && w.charge < TURNSTILE.hold) continue;
    w.charge = 0;
    const kept = Math.sign(across) * 10; // along that wall
    w.turning = { t: 0, from: side * Math.abs(through), to: -side * (reach + 1), across: kept, angle: w.angle, spin: -side * Math.sign(kept) }; // which wall it takes says which way it turns
    sound('turnstile');
  }
}
// --- Drawing -----------------------------------------------------------------------

function drawTriangleObstacles(walls, paint = ctx) {
  const now = performance.now();
  const dot = (x, y, radius, color) => {
    paint.beginPath();
    paint.arc(x, y, radius, 0, Math.PI * 2);
    paint.fillStyle = color;
    paint.fill();
  };
  for (const w of walls) {
    if (w.turnstile) {
      // Three steel arms on a hub, the first of them pointing across the hallway.
      const x = (w.x1 + w.x2) / 2;
      const y = (w.y1 + w.y2) / 2;
      const first = Math.atan2(w.y2 - w.y1, w.x2 - w.x1) + w.angle;
      const arms = (dx, dy, color, width) => {
        paint.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = first + i * Math.PI * 2 / 3;
          paint.moveTo(x + dx, y + dy);
          paint.lineTo(x + dx + Math.cos(a) * TURNSTILE.arm, y + dy + Math.sin(a) * TURNSTILE.arm);
        }
        paint.strokeStyle = color;
        paint.lineWidth = width;
        paint.stroke();
      };
      paint.lineCap = 'round';
      arms(2, 3, 'rgba(20, 0, 10, 0.4)', 5);
      arms(0, 0, '#3d4a63', 5);
      arms(0, 0, '#c9d6ea', 3);
      paint.lineCap = 'butt';
      dot(x, y, 8, '#3d4a63');
      dot(x, y, 6.5, '#c9d6ea');
      dot(x, y, 2.5, '#3d4a63');
    } else if (w.flap) {
      // Where it is now, part way through its swing if it has just been pushed.
      const k = w.pushed ? Math.min(1, (now - w.pushed) / 1000 / TURN_TIME) : 1;
      const ends = w.over ? [w.from, w.to] : [w.to, w.from]; // where it was, where it's going
      const one = Math.atan2(ends[0].y - w.y1, ends[0].x - w.x1);
      const two = Math.atan2(ends[1].y - w.y1, ends[1].x - w.x1);
      const angle = w.angle ?? one + Math.atan2(Math.sin(two - one), Math.cos(two - one)) * k; // w.angle: the title screen's
      const len = Math.hypot(w.from.x - w.x1, w.from.y - w.y1);
      const end = { x: w.x1 + Math.cos(angle) * len, y: w.y1 + Math.sin(angle) * len };
      // Gold, like the square maze's turning sections: it's a wall that moves.
      const gold = GATE_COLORS[0];
      const bar = (dx, dy, color, width) => {
        paint.beginPath();
        paint.moveTo(w.x1 + dx, w.y1 + dy);
        paint.lineTo(end.x + dx, end.y + dy);
        paint.strokeStyle = color;
        paint.lineWidth = width;
        paint.stroke();
      };
      // Two pegs, one on the outer side of each place: the wall can only swing between them.
      const off = CONFIG.wallThickness / 2 + 2;
      [w.from, w.to].forEach((rest, i) => {
        const n = w.into[i];
        const x = w.x1 + (rest.x - w.x1) / len * (len - 9) - n.x * off;
        const y = w.y1 + (rest.y - w.y1) / len * (len - 9) - n.y * off;
        dot(x + 2, y + 3, 4, 'rgba(20, 0, 10, 0.4)');
        dot(x, y, 4, '#f4f6fa');
        dot(x, y, 1.8, '#5d6b82');
      });
      paint.lineCap = 'round';
      bar(2, 3, 'rgba(20, 0, 10, 0.4)', CONFIG.wallThickness - 1);
      bar(0, 0, gold.edge, CONFIG.wallThickness - 1);
      bar(0, 0, gold.fill, CONFIG.wallThickness - 3);
      paint.lineCap = 'butt';
      dot(w.x1, w.y1, 5.5, gold.fill);
      dot(w.x1, w.y1, 2.2, gold.dark);
    } else if (w.bumper && !w.smashed) {
      const flash = now < w.hit ? 0 : Math.max(0, 1 - (now - w.hit) / 180);
      const r = BUMPER_RADIUS * (1 + 0.3 * flash);
      const disc = (x, y, radius, color) => {
        paint.beginPath();
        paint.arc(x, y, radius, 0, Math.PI * 2);
        paint.fillStyle = color;
        paint.fill();
      };
      disc(w.x1 + 2, w.y1 + 3, r, 'rgba(20, 0, 10, 0.4)');
      disc(w.x1, w.y1, r, '#f4f6fa');
      disc(w.x1, w.y1, r * 0.75, flash ? '#fff3a0' : '#ffb000');
      disc(w.x1, w.y1, r * 0.35, flash ? '#ffffff' : '#d63a1f');
    }
  }
}
