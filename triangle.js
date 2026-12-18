// =============================================================================
// triangle.js — the triangle-shaped maze: its grid, random mazes with one layer, and
// mazes with two. Everything is inside TRIANGLE, so none of its names clash with the
// square maze's files. game.js uses what's listed at the end.
//
// It started as the prototype in ../tilt-maze-triangle. maze.js and layers.js from there
// are below, one after the other.
// =============================================================================
'use strict';

const TRIANGLE = (() => {
// =============================================================================
// One layer: a random triangle maze.
//
// The big triangle is a grid of small ones, `size` rows high. Row 0 is the tip, and every
// row has two more cells than the one above it:
//
//            /\            row 0:  1 cell
//           /\/\           row 1:  3 cells
//          /\/\/\          row 2:  5 cells
//
// In a row, cells 0, 2, 4... point up and cells 1, 3, 5... point down. Each cell has at most
// three neighbours. All the walls are on lines parallel to one of the big triangle's sides, so
// a hallway is a strip of cells along one of those directions.
//
// Grid points: point (r, i) is on line r (0 = the tip, `size` = the bottom side), counted from
// the left, with i from 0 to r.
//
// Wall directions: 'flat' is parallel to the bottom, 'left' to the left side of the big
// triangle (so it leans like /) and 'right' to its right side (it leans like \).
// =============================================================================

const cellId = (r, k) => r * r + k; // numbers the cells from 0: there are r * r cells above row r

// And back again.
function cellAt(id) {
  const r = Math.floor(Math.sqrt(id));
  return { r, k: id - r * r };
}

// The neighbours of a cell, each with the wall in between: its direction and two grid points.
function neighboursOf(size, r, k) {
  const list = [];
  const add = (nr, nk, dir, from, to) => {
    if (nr >= 0 && nr < size && nk >= 0 && nk <= 2 * nr) list.push({ r: nr, k: nk, dir, from, to });
  };
  const i = k >> 1;
  if (k % 2 === 0) { // points up
    add(r, k - 1, 'left', [r, i], [r + 1, i]);
    add(r, k + 1, 'right', [r, i], [r + 1, i + 1]);
    add(r + 1, k + 1, 'flat', [r + 1, i], [r + 1, i + 1]);
  } else { // points down
    add(r, k - 1, 'right', [r, i], [r + 1, i + 1]);
    add(r, k + 1, 'left', [r, i + 1], [r + 1, i + 1]);
    add(r - 1, k - 1, 'flat', [r, i], [r, i + 1]);
  }
  return list;
}

// The three grid points of a cell.
function cornersOf(r, k) {
  const i = k >> 1;
  return k % 2 === 0
    ? [[r, i], [r + 1, i + 1], [r + 1, i]]
    : [[r, i], [r, i + 1], [r + 1, i + 1]];
}

// Carves a path through every cell, so there's exactly one route between any two. `straight`
// (0 to 1) is how often it carries on along a hallway if it can, instead of turning at random.
// `hop` is how often it goes on from any earlier cell instead of the last one. Without that,
// there are only a few different small mazes.
function carveMaze(size, straight, hop) {
  const visited = new Set([0]);
  const open = new Set(); // 'a-b' for each pair of neighbouring cells without a wall in between
  const links = Array.from({ length: size * size }, () => []);
  const stack = [{ r: 0, k: 0, crossed: null, before: null }];

  while (stack.length > 0) {
    const at = Math.random() < hop ? Math.floor(Math.random() * stack.length) : stack.length - 1;
    const cell = stack[at];
    const options = neighboursOf(size, cell.r, cell.k).filter((n) => !visited.has(cellId(n.r, n.k)));
    if (options.length === 0) { stack.splice(at, 1); continue; }

    // Along a hallway you cross the same two directions in turn: \ / \ / \ /
    const ahead = options.find((n) => n.dir === cell.before);
    const next = ahead && Math.random() < straight ? ahead : options[Math.floor(Math.random() * options.length)];
    const a = cellId(cell.r, cell.k);
    const b = cellId(next.r, next.k);
    visited.add(b);
    open.add(Math.min(a, b) + '-' + Math.max(a, b));
    links[a].push(b);
    links[b].push(a);
    stack.push({ r: next.r, k: next.k, crossed: next.dir, before: cell.crossed });
  }
  return { size, open, links };
}

// The cells on the way from one cell to another.
function routeBetween(maze, from, to) {
  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const cell = queue.shift();
    if (cell === to) break;
    for (const next of maze.links[cell]) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, cell);
      queue.push(next);
    }
  }
  const route = [];
  for (let cell = to; cell !== null; cell = cameFrom.get(cell)) route.unshift(cell);
  return route;
}

// The walls as long straight pieces: [from, to], both grid points. The first three are the
// sides of the big triangle.
function wallsOf(maze) {
  const { size } = maze;
  const lines = new Map(); // direction and line -> the places along it that have a wall
  for (let r = 0; r < size; r++) {
    for (let k = 0; k <= 2 * r; k++) {
      for (const n of neighboursOf(size, r, k)) {
        const a = cellId(r, k);
        const b = cellId(n.r, n.k);
        if (a > b || maze.open.has(a + '-' + b)) continue; // each wall only once
        const [pr, pi] = n.from;
        const [line, at] = n.dir === 'flat' ? [pr, pi] : n.dir === 'left' ? [pi, pr] : [pr - pi, pr];
        const key = n.dir + ' ' + line;
        if (!lines.has(key)) lines.set(key, []);
        lines.get(key).push({ at, from: n.from, to: n.to });
      }
    }
  }

  const walls = [[[0, 0], [size, 0]], [[0, 0], [size, size]], [[size, 0], [size, size]]];
  for (const pieces of lines.values()) {
    pieces.sort((a, b) => a.at - b.at);
    let current = null;
    for (const p of pieces) {
      if (current && p.at === current.last + 1) {
        current.wall[1] = p.to;
        current.last = p.at;
      } else {
        current = { last: p.at, wall: [p.from, p.to] };
        walls.push(current.wall);
      }
    }
  }
  return walls;
}

// The cells in the middle of the big triangle: usually one. If the size is a multiple of 3,
// there's a grid point exactly in the middle, so then it's the six cells around that.
function middleCells(size) {
  const r = Math.floor(2 * size / 3);
  if (size % 3 !== 0) return [{ r, k: r }];
  return [-1, 0, 1].flatMap((step) => [{ r: r - 1, k: r - 1 + step }, { r, k: r + step }]);
}

// How many cells there are down each wrong turn off the route.
function wrongTurns(maze, route) {
  const onRoute = new Set(route);
  const count = (cell, from) => 1 + maze.links[cell]
    .filter((next) => next !== from)
    .reduce((sum, next) => sum + count(next, cell), 0);
  return route.flatMap((cell) => maze.links[cell].filter((next) => !onRoute.has(next)).map((next) => count(next, cell)));
}

// The route has to take you around the maze. Otherwise it could go almost straight to the goal,
// and the rest of the maze wouldn't matter.
// - Goal in the middle: it goes through both bottom corners first.
// - Goal in a corner: it goes through the middle and the other bottom corner. In the smallest
//   maze just the middle, or there would be hardly any room left for wrong turns.
function goesAround(size, route, cornerGoal) {
  if (!cornerGoal) return passesBothCorners(size, route);
  const middle = middleCells(size).map((c) => cellId(c.r, c.k));
  return route.some((cell) => middle.includes(cell)) && (size <= 5 || passesBothCorners(size, route));
}

// A corner is a small triangle, about a third as high as the whole maze.
function passesBothCorners(size, route) {
  const reach = Math.ceil(size / 3);
  let left = false;
  let right = false;
  for (const cell of route) {
    const { r, k } = cellAt(cell);
    const width = 2 * (reach - size + r); // how far the corner goes in this row (below 0 = not at all)
    if (k <= width) left = true;
    if (2 * r - k <= width) right = true;
  }
  return left && right;
}

// -----------------------------------------------------------------------------
// Loops: big wrong turns get a second way out, so they become another way to go instead of a
// dead end you can see from afar and ignore. As in the square game, a wall at the far end of
// the branch is opened onto a part of the maze you need anyway.
// -----------------------------------------------------------------------------

// Every side of every cell, by the grid points at its two ends: the cells on either side of
// it (just one for the outer sides).
function sidesByPoint(size) {
  const sides = new Map();
  const byPoint = new Map();
  for (let r = 0; r < size; r++) {
    for (let k = 0; k <= 2 * r; k++) {
      const [p, q, s] = cornersOf(r, k);
      for (const [a, b] of [[p, q], [q, s], [s, p]]) {
        const key = [a + '', b + ''].sort().join('|');
        if (!sides.has(key)) {
          const side = { cells: [] };
          sides.set(key, side);
          for (const point of [a, b]) {
            if (!byPoint.has(point + '')) byPoint.set(point + '', []);
            byPoint.get(point + '').push(side);
          }
        }
        sides.get(key).cells.push(cellId(r, k));
      }
    }
  }
  return byPoint;
}

// Would opening the wall between cells a and b leave a grid point with no wall at all? That
// would be an empty room of six cells around it, which doesn't look like a maze any more.
function wouldLeaveRoom(maze, byPoint, a, b) {
  const { r, k } = cellAt(a);
  const between = neighboursOf(maze.size, r, k).find((n) => cellId(n.r, n.k) === b);
  const isWall = (side) => side.cells.length === 1 ||
    !maze.open.has(Math.min(...side.cells) + '-' + Math.max(...side.cells));
  return [between.from, between.to].some((point) => byPoint.get(point + '').filter(isWall).length <= 1);
}

// The cells that no way from the start to the goal goes through: the wrong turns.
function skippedCells(maze, keep) {
  const degree = maze.links.map((l) => l.length);
  const skipped = new Set();
  const queue = [];
  degree.forEach((d, cell) => { if (d <= 1 && !keep.includes(cell)) queue.push(cell); });
  while (queue.length > 0) {
    const cell = queue.pop();
    if (skipped.has(cell)) continue;
    skipped.add(cell);
    for (const next of maze.links[cell]) {
      if (skipped.has(next)) continue;
      degree[next]--;
      if (degree[next] <= 1 && !keep.includes(next)) queue.push(next);
    }
  }
  return skipped;
}

function openBetween(maze, a, b) {
  maze.open.add(Math.min(a, b) + '-' + Math.max(a, b));
  maze.links[a].push(b);
  maze.links[b].push(a);
}

function closeBetween(maze, a, b) {
  maze.open.delete(Math.min(a, b) + '-' + Math.max(a, b));
  maze.links[a].splice(maze.links[a].indexOf(b), 1);
  maze.links[b].splice(maze.links[b].indexOf(a), 1);
}

// Turns up to `most` wrong turns of at least `minBranch` cells into loops, biggest first, by opening a wall
// from as deep in the branch as possible. An opening is only used if:
//   - the loop it makes goes around at least `minLoop` cells (a short one is a pointless detour
//     around a stub of wall),
//   - going through it is at least `minDetour` cells slower than the true route, so the loop
//     is a way that also works but costs time, never a shortcut. The true route stays the same,
//   - it doesn't leave an empty room, and the goal still has just one way in.
// Returns how much slower each loop is, in cells.
function addLoops(maze, start, goal, opts) {
  const { most, minBranch, minLoop, minDetour } = opts;
  const byPoint = sidesByPoint(maze.size);
  const hopeless = new Set();
  const detours = [];

  for (let round = 0; round < 30 && detours.length < most; round++) {
    const skipped = skippedCells(maze, [start, goal]);
    const fromStart = stepsFrom(maze, start);
    const fromGoal = stepsFrom(maze, goal);
    const route = fromStart[goal];

    // The biggest branch that hasn't been tried in vain yet.
    let target = null;
    const seen = new Set();
    for (const first of skipped) {
      if (seen.has(first)) continue;
      const cells = [first];
      seen.add(first);
      for (let i = 0; i < cells.length; i++) {
        for (const next of maze.links[cells[i]]) {
          if (skipped.has(next) && !seen.has(next)) { seen.add(next); cells.push(next); }
        }
      }
      const id = Math.min(...cells) + ':' + cells.length;
      if (cells.length < minBranch || hopeless.has(id)) continue;
      if (!target || cells.length > target.cells.length) target = { cells, id };
    }
    if (!target) break;

    // How deep each cell is in the branch, from where it joins the rest.
    const inBranch = new Set(target.cells);
    const depth = new Map();
    const queue = target.cells.filter((c) => maze.links[c].some((n) => !inBranch.has(n)));
    queue.forEach((c) => depth.set(c, 0));
    for (let i = 0; i < queue.length; i++) {
      for (const next of maze.links[queue[i]]) {
        if (inBranch.has(next) && !depth.has(next)) { depth.set(next, depth.get(queue[i]) + 1); queue.push(next); }
      }
    }

    let best = null;
    for (const a of target.cells) {
      const { r, k } = cellAt(a);
      for (const n of neighboursOf(maze.size, r, k)) {
        const b = cellId(n.r, n.k);
        if (skipped.has(b) || b === goal || maze.links[a].includes(b)) continue;
        if (wouldLeaveRoom(maze, byPoint, a, b)) continue;
        if (routeBetween(maze, a, b).length < minLoop) continue;
        // The quickest way from the start to the goal through the new opening.
        const through = Math.min(fromStart[a] + 1 + fromGoal[b], fromStart[b] + 1 + fromGoal[a]);
        const detour = through - route;
        if (detour < minDetour) continue;
        const score = depth.get(a) + Math.random() * 0.5; // random tie-break
        if (!best || score > best.score) best = { a, b, score, detour };
      }
    }
    if (!best) { hopeless.add(target.id); continue; }
    openBetween(maze, best.a, best.b);
    detours.push(best.detour);
  }
  return detours;
}

// How many steps every cell is from one cell.
function stepsFrom(maze, from) {
  const steps = new Array(maze.links.length).fill(Infinity);
  steps[from] = 0;
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const next of maze.links[queue[i]]) {
      if (steps[next] === Infinity) { steps[next] = steps[queue[i]] + 1; queue.push(next); }
    }
  }
  return steps;
}

// Makes a number of mazes and keeps the best one: a long route from the tip around to the
// goal, with wrong turns that go somewhere, and few but long walls, so it has real hallways
// and doesn't look cluttered. More tries make better mazes, but also more alike.
// `cornerGoal` puts the goal in one of the bottom corners instead of the middle.
// `loops` (optional): { most, minBranch, minLoop, minDetour } turns big wrong turns into loops, see addLoops.
function generateTriangleMaze(size, cornerGoal, loops = null, tries = 15) {
  const start = { r: 0, k: 0 };
  const goal = cornerGoal ? { r: size - 1, k: Math.random() < 0.5 ? 0 : 2 * (size - 1) } : middleCells(size)[0];
  const cells = size * size;
  const aim = 0.5 + Math.random() * 0.2; // share of the maze that's on the route
  let best = null;
  let tried = 0;
  while (tried < tries) {
    const maze = carveMaze(size, 0.45, size < 10 ? 0.2 : 0); // big ones are different enough without it, and quicker to make
    if (maze.links[cellId(goal.r, goal.k)].length > 1) continue; // the goal only has one way in
    const route = routeBetween(maze, cellId(start.r, start.k), cellId(goal.r, goal.k));
    if (!goesAround(size, route, cornerGoal)) continue;
    tried++;
    const walls = wallsOf(maze);
    const turns = wrongTurns(maze, route);
    const real = turns.filter((n) => n >= 4).length;
    const stubs = turns.filter((n) => n < 3).length;
    const score = Math.min(4, real) * 0.35 - stubs * 0.1 - Math.abs(route.length / cells - aim) * 4 - walls.length / cells * 3;
    if (!best || score > best.score) best = { ...maze, walls, start, goal, route, score };
  }
  best.detours = []; // for each loop, how many cells slower it is than the true route
  if (loops) {
    const from = cellId(start.r, start.k);
    const to = cellId(goal.r, goal.k);
    best.detours = addLoops(best, from, to, loops);
    best.walls = wallsOf(best);
    best.route = routeBetween(best, from, to);
  }
  return best;
}

// =============================================================================
// Two layers. They work like the square maze's two layers (layers.js), which explains the
// idea in more detail.
//
// Layer 2 is 3 rows smaller and sits centered under layer 1, one hallway in from each side.
// Its grid lines up with layer 1's, so layer 2 cell (r, k) is exactly under layer 1 cell
// (r + 2, k + 2). The outer ring of layer 1 has nothing under it.
//
// Each layer is cut into areas that can't reach each other on that layer. Portals join them:
// a hole on layer 1 with a ramp right under it on layer 2. Entering one on either layer takes
// you to the other. The plans below say which areas get joined.
// =============================================================================

// The same plans as in the square game:
//
//   start --hole--> trap    A dead end: the only way out is back up.
//   start --hole--> loop    A section with two holes into it, so you can drop in one
//   start --hole--> loop    and come back up the other.
//   start --hole--> route   The one right hole.
//   goal  <--ramp-- route   Its section leads up to the goal area.
const TRIANGLE_LAYER_PLANS = {
  single: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['route'],
    portals: [['start', 'route'], ['goal', 'route']],
  },
  trapOnly: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['trap', 'route'], // smallest first
    portals: [['start', 'trap'], ['start', 'route'], ['goal', 'route']],
  },
  // Unlike the square game, the route section is the biggest one on layer 2. Triangle cells are
  // small, so in a smaller section the trip across layer 2 is hardly ever long enough.
  loopOnly: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['loop', 'route'],
    portals: [['start', 'loop'], ['start', 'loop'], ['start', 'route'], ['goal', 'route']],
  },
  noSide: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['trap', 'loop', 'route'],
    portals: [['start', 'trap'], ['start', 'loop'], ['start', 'loop'], ['start', 'route'], ['goal', 'route']],
  },
};

// For each size of layer 1: where the goal is, which plans it uses (one is picked at random),
// the smallest allowed layer 1 area and layer 2 section in cells, the fewest steps for each
// part of the true route, and how many layouts are built before the best one is kept. Sizes not listed only come with one layer.
// The goal is in a bottom corner up to size 9, where that leaves far more good layouts, and in
// the middle from 10. The plans match the square mazes with about as much floor.
// `minLeg` is the fewest steps for the parts of the true route on layer 1, and on layer 2.
const TRIANGLE_LAYOUTS = {
  7: { goal: 'corner', plans: ['single'], minAreaCells: 10, minSectionCells: 16, minLeg: [7, 6], candidates: 300 },
  8: { goal: 'corner', plans: ['trapOnly'], minAreaCells: 12, minSectionCells: 6, minLeg: [9, 7], candidates: 120 },
  9: { goal: 'corner', plans: ['loopOnly', 'trapOnly'], minAreaCells: 15, minSectionCells: 8, minLeg: [11, 8], candidates: 100 },
  10: { goal: 'center', plans: ['loopOnly', 'trapOnly'], minAreaCells: 18, minSectionCells: 9, minLeg: [14, 10], candidates: 100 },
  11: { goal: 'center', plans: ['noSide'], minAreaCells: 20, minSectionCells: 9, minLeg: [15, 11], candidates: 80 },
};

const TRIANGLE_LAYER_GAP = 3; // layer 2 has this many rows fewer

// Layer 2 cell id -> the layer 1 cell above it, and back (-1 = none under it).
const cellAbove = (id2) => { const { r, k } = cellAt(id2); return cellId(r + 2, k + 2); };
function cellBelow(size2, id1) {
  const { r, k } = cellAt(id1);
  const r2 = r - 2, k2 = k - 2;
  return r2 >= 0 && r2 < size2 && k2 >= 0 && k2 <= 2 * r2 ? cellId(r2, k2) : -1;
}

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function weightedPick(weights) {
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll < 0) return i;
  }
  return weights.length - 1;
}

// Gives every cell an area number. Cells that can reach each other share one.
function labelAreas(maze) {
  const id = new Array(maze.links.length).fill(-1);
  const sizes = [];
  for (let first = 0; first < id.length; first++) {
    if (id[first] !== -1) continue;
    const cells = [first];
    id[first] = sizes.length;
    for (let i = 0; i < cells.length; i++) {
      for (const next of maze.links[cells[i]]) {
        if (id[next] === -1) { id[next] = sizes.length; cells.push(next); }
      }
    }
    sizes.push(cells.length);
  }
  return { id, sizes };
}

// Puts walls back into a maze to cut it into (cuts + 1) areas, trying random cuts until
// `accept(areas)` is happy.
function splitMaze(maze, cuts, accept) {
  const openings = [...maze.open].map((key) => key.split('-').map(Number));
  for (let attempt = 0; attempt < 60; attempt++) {
    const closed = shuffled(openings).slice(0, cuts);
    closed.forEach(([a, b]) => closeBetween(maze, a, b));
    const areas = labelAreas(maze);
    if (accept(areas)) return areas;
    closed.forEach(([a, b]) => openBetween(maze, a, b));
  }
  return null;
}

// The three sides of a cell, in the order of cornersOf: each with the cell on the other side
// (or -1 at the edge of the layer).
function sidesOfCell(size, r, k) {
  const corners = cornersOf(r, k).map(String);
  const neighbours = neighboursOf(size, r, k);
  return [[0, 1], [1, 2], [2, 0]].map(([x, y]) => {
    const n = neighbours.find((nb) => {
      const ends = [String(nb.from), String(nb.to)];
      return ends.includes(corners[x]) && ends.includes(corners[y]);
    });
    return n ? cellId(n.r, n.k) : -1;
  });
}

const hasWall = (maze, cell, other) => other === -1 || !maze.links[cell].includes(other);

// Do two cells share a corner?
function touching(a, b) {
  const A = cellAt(a);
  const B = cellAt(b);
  const corners = cornersOf(A.r, A.k).map(String);
  return cornersOf(B.r, B.k).some((p) => corners.includes(String(p)));
}

// =============================================================================
// The straight hallways of one layer, for the obstacles (see placeShapeObstacles in
// obstacles.js, which explains what's listed). In hallway widths, from layer 1's tip, with x
// to the right and y down. A hallway is a strip of cells between two parallel lines: along
// it, every cell has one side on those lines (its side wall), and you cross the other two.
// =============================================================================
const SIDE = 2 / Math.sqrt(3); // a cell's side, in hallway widths

// A grid point in hallway widths from layer 1's tip. Layer 2's point (r, i) is layer 1's (r + 2, i + 1).
function unitPoint([r, i], layer) {
  const R = r + (layer ? 2 : 0);
  const I = i + (layer ? 1 : 0);
  return { x: (I - R / 2) * SIDE, y: R };
}

// For the power-ups (powerups.js), in the same units: the middle of a cell, the cells next to
// it (with or without a wall in between), and the wall between two cells.
function middleOf(maze, layer, id) {
  const { r, k } = cellAt(id);
  const c = cornersOf(r, k).map((p) => unitPoint(p, layer));
  return { x: (c[0].x + c[1].x + c[2].x) / 3, y: (c[0].y + c[1].y + c[2].y) / 3 };
}
function neighbourIds(maze, id) {
  const { r, k } = cellAt(id);
  return neighboursOf(maze.size, r, k).map((n) => cellId(n.r, n.k));
}
function wallPiece(maze, layer, a, b) {
  const { r, k } = cellAt(a);
  const n = neighboursOf(maze.size, r, k).find((x) => cellId(x.r, x.k) === b);
  const p = unitPoint(n.from, layer);
  const q = unitPoint(n.to, layer);
  return { x1: p.x, y1: p.y, x2: q.x, y2: q.y };
}

function hallways(maze, layer) {
  const { size } = maze;
  const point = (p) => unitPoint(p, layer);
  const linked = (a, b) => maze.links[a].includes(b);
  const sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
  const dot = (p, q) => p.x * q.x + p.y * q.y;

  // Every cell's three sides: direction, ends (grid points) and the cell across (-1 = the edge).
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let k = 0; k <= 2 * r; k++) {
      const i = k >> 1;
      const ns = neighboursOf(size, r, k);
      const all = k % 2 === 0
        ? [['left', [r, i], [r + 1, i]], ['right', [r, i], [r + 1, i + 1]], ['flat', [r + 1, i], [r + 1, i + 1]]]
        : [['right', [r, i], [r + 1, i + 1]], ['left', [r, i + 1], [r + 1, i + 1]], ['flat', [r, i], [r, i + 1]]];
      const id = cellId(r, k);
      const sides = all.map(([dir, from, to]) => {
        const n = ns.find((x) => x.dir === dir);
        const other = n ? cellId(n.r, n.k) : -1;
        return { dir, from, to, other, wall: other === -1 || !linked(id, other) };
      });
      const corners = cornersOf(r, k).map(point);
      cells[id] = { sides, middle: { x: (corners[0].x + corners[1].x + corners[2].x) / 3, y: (corners[0].y + corners[1].y + corners[2].y) / 3 } };
    }
  }

  // For each direction: grid point -> the sides in that direction that end there.
  const sidesAt = {};
  for (const dir of ['flat', 'left', 'right']) {
    const map = new Map();
    cells.forEach((c) => c.sides.filter((s) => s.dir === dir).forEach((s) => {
      const key = [s.from, s.to].map(String).sort().join(' ');
      for (const p of [s.from, s.to]) {
        if (!map.has(String(p))) map.set(String(p), new Map());
        const here = map.get(String(p));
        here.set(key, (here.get(key) || false) || s.wall); // a side has two cells: a wall if either says so
      }
    }));
    sidesAt[dir] = map;
  }

  const runs = [];
  for (const dir of ['flat', 'left', 'right']) {
    const along = (c) => cells[c].sides.filter((s) => s.dir !== dir && s.other !== -1 && !s.wall).map((s) => s.other);
    const seen = new Set();
    for (let id = 0; id < cells.length; id++) {
      if (seen.has(id) || !along(id).length) continue;
      // To one end of the strip, then along it to the other.
      let prev = -1;
      let cur = id;
      for (let next; (next = along(cur).find((c) => c !== prev)) !== undefined;) { prev = cur; cur = next; }
      const list = [cur];
      prev = -1;
      for (let next; (next = along(cur).find((c) => c !== prev)) !== undefined;) { prev = cur; cur = next; list.push(cur); }
      list.forEach((c) => seen.add(c));
      runs.push(makeRun(dir, list));
    }
  }

  function makeRun(dir, list) {
    const first = cells[list[0]].middle;
    const last = cells[list[list.length - 1]].middle;
    const wallSide = (id) => cells[id].sides.find((s) => s.dir === dir);
    // Along the strip: the direction of its side walls, pointing from the first cell to the last.
    // (Not simply first to last: the cells' middles zigzag.)
    const s0 = wallSide(list[0]);
    const d = sub(point(s0.to), point(s0.from));
    const flip = dot(d, sub(last, first)) < 0 ? -1 : 1;
    const u = { x: flip * d.x / SIDE, y: flip * d.y / SIDE };
    const n = { x: -u.y, y: u.x }; // side 1 is this way
    // How far the strip's middle line is from the first cell's middle, across it.
    const across = list.map((id) => { const s = wallSide(id); return dot(sub(point(s.from), first), n); });
    const middleLine = (Math.min(...across) + Math.max(...across)) / 2;
    const at = list.map((id) => dot(sub(cells[id].middle, first), u));
    const midAt = (along) => ({ x: first.x + u.x * along + n.x * middleLine, y: first.y + u.y * along + n.y * middleLine });

    const sides = list.map((id, j) => {
      const pair = [null, null];
      const s = wallSide(id);
      if (!s.wall) return pair;
      const side = across[j] > middleLine ? 1 : 0;
      const mid = midAt(at[j]);
      pair[side] = { x: mid.x, y: mid.y, nx: side ? n.x : -n.x, ny: side ? n.y : -n.y };
      return pair;
    });

    const pinSpots = new Map(); // grid point -> spot
    const gaps = list.slice(0, -1).map((id, j) => {
      const shared = cells[id].sides.find((s) => s.other === list[j + 1]);
      const ends = [null, null];
      for (const gp of [shared.from, shared.to]) {
        const p = point(gp);
        const side = dot(sub(p, first), n) > middleLine ? 1 : 0;
        const end = { x: p.x, y: p.y, nx: side ? -n.x : n.x, ny: side ? -n.y : n.y };
        ends[side] = end;
        const key = String(gp);
        if (!pinSpots.has(key)) {
          // The side wall has to be solid on both sides of the spot.
          const here = sidesAt[dir].get(key);
          const ok = here.size === 2 && [...here.values()].every(Boolean);
          pinSpots.set(key, { ...end, side, at: dot(sub(p, first), u), cells: [], ok });
        }
        pinSpots.get(key).cells.push(id, list[j + 1]);
      }
      // A bump goes straight across the strip, square to its walls, halfway along the slanted
      // side between the two cells. So it meets the side wall of each cell, and both have to be
      // solid for it.
      const gapAt = dot(sub({ x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2 }, first), u);
      const lineAt = (offset) => ({ x: first.x + u.x * gapAt + n.x * offset, y: first.y + u.y * gapAt + n.y * offset });
      const bumpEnds = [
        { ...lineAt(Math.min(...across)), nx: n.x, ny: n.y },
        { ...lineAt(Math.max(...across)), nx: -n.x, ny: -n.y },
      ];
      return { at: gapAt, ends: bumpEnds, bumpOk: wallSide(id).wall && wallSide(list[j + 1]).wall };
    });

    // Every spot is the tip of one of the cells. If that cell ends the hallway, the pin would be
    // tucked into the corner against the end wall, so it only counts with hallway on both sides.
    for (const spot of pinSpots.values()) if (spot.cells.length < 4) spot.ok = false;

    const half = SIDE / 4; // the strip goes on half a step past the first and last cells' middles
    return { cells: list, at, start: -half, end: at[at.length - 1] + half, sides, gaps, pinSpots: [...pinSpots.values()] };
  }

  return { runs, area: size * size * SIDE * SIDE * Math.sqrt(3) / 4 };
}

// Builds many layouts and keeps the best one (see scoreTriangleLayout).
function generateTriangleLayers(size) {
  const layout = TRIANGLE_LAYOUTS[size];
  for (const name of shuffled(layout.plans)) {
    let best = null;
    let found = 0;
    for (let attempt = 0; attempt < 5000 && found < layout.candidates; attempt++) {
      const world = tryTriangleLayers(size, layout, TRIANGLE_LAYER_PLANS[name]);
      if (!world) continue;
      found++;
      world.plan = name;
      world.score = scoreTriangleLayout(world);
      if (!best || world.score.total > best.score.total) best = world;
    }
    if (best) {
      best.found = found;
      for (const m of best.mazes) m.walls = wallsOf(m);
      return best;
    }
  }
  throw new Error('Could not build a two-layer triangle maze of size ' + size + '.');
}

function tryTriangleLayers(size, layout, plan) {
  const size2 = size - TRIANGLE_LAYER_GAP;
  const cells1 = size * size;
  const start = cellId(0, 0);
  const goalAt = layout.goal === 'corner'
    ? { r: size - 1, k: Math.random() < 0.5 ? 0 : 2 * (size - 1) }
    : middleCells(size)[0];
  const goal = cellId(goalAt.r, goalAt.k);

  // --- Layer 1: cut into areas, one with the start and one with the goal ---------
  const m1 = carveMaze(size, 0.45, 0.2);
  if (m1.links[goal].length > 1) return null; // the goal has one way in
  const areas1 = splitMaze(m1, plan.layer1Areas.length - 1, (a) =>
    a.id[start] !== a.id[goal] &&
    a.sizes[a.id[start]] >= 0.3 * cells1 &&
    a.sizes.every((n) => n >= layout.minAreaCells));
  if (!areas1) return null;
  const area1 = { start: areas1.id[start], goal: areas1.id[goal] };
  const others1 = shuffled(areas1.sizes.map((_, i) => i).filter((i) => i !== area1.start && i !== area1.goal));
  plan.layer1Areas.filter((a) => a !== 'start' && a !== 'goal').forEach((name, i) => { area1[name] = others1[i]; });

  // --- Layer 2: cut into sections. The plan lists them smallest first -------------
  const m2 = carveMaze(size2, 0.45, 0.2);
  const areas2 = splitMaze(m2, plan.layer2Areas.length - 1, (a) =>
    Math.min(...a.sizes) >= layout.minSectionCells &&
    Math.max(...a.sizes) >= 0.35 * size2 * size2);
  if (!areas2) return null;
  const bySize = areas2.sizes.map((n, i) => ({ n, i })).sort((a, b) => a.n - b.n);
  const area2 = {};
  plan.layer2Areas.forEach((name, i) => { area2[name] = bySize[i].i; });

  // --- Portals ------------------------------------------------------------------------
  // A portal is a layer 1 cell with layer 2 under it. The hole sits against one of the cell's
  // sides, so the ball can roll past it. That side has to be a wall on both layers, since the
  // ramp is in the very same spot. Portals never touch each other, and portals in the same area
  // are at least 4 steps apart. Nothing goes right by the start or the goal.
  const portals = [];
  const fromStart = stepsFrom(m1, start);
  const fromGoal = stepsFrom(m1, goal);

  function wallSides(c1, c2) {
    const a = cellAt(c1);
    const b = cellAt(c2);
    const s1 = sidesOfCell(size, a.r, a.k);
    const s2 = sidesOfCell(size2, b.r, b.k);
    return [0, 1, 2].filter((i) => hasWall(m1, c1, s1[i]) && hasWall(m2, c2, s2[i]));
  }

  function canUse(c1, c2, a1, a2) {
    if (areas1.id[c1] !== area1[a1] || areas2.id[c2] !== area2[a2]) return false;
    if (fromStart[c1] < 3 || fromGoal[c1] < 4) return false;
    if (!wallSides(c1, c2).length) return false;
    for (const p of portals) {
      if (p.cell1 === c1 || touching(p.cell1, c1)) return false;
      if (p.a1 === a1 && p.steps1[c1] < 4) return false;
      if (p.a2 === a2 && p.steps2[c2] < 4) return false;
    }
    return true;
  }

  for (const [a1, a2] of plan.portals) {
    const spots = [];
    for (let c2 = 0; c2 < size2 * size2; c2++) {
      const c1 = cellAbove(c2);
      if (canUse(c1, c2, a1, a2)) spots.push({ c1, c2 });
    }
    if (!spots.length) return null;
    // The ends of branches (on either layer) are 3 times as likely, so that going down a branch
    // has a purpose. The holes on the true route also prefer spots far from the other end of their
    // part of it: the right hole far from the start, and the ramp up to the goal far from both the
    // right hole and the goal. Otherwise the trip across layer 2 is often very short.
    const rightHole = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
    const far = ({ c1, c2 }) => {
      if (a2 !== 'route') return 1;
      if (a1 === 'start') return fromStart[c1] ** 2;
      return (rightHole.steps2[c2] * fromGoal[c1]) ** 2;
    };
    const weights = spots.map(({ c1, c2 }) => far({ c1, c2 }) * (1 + (m1.links[c1].length === 1 ? 2 : 0) + (m2.links[c2].length === 1 ? 2 : 0)));
    const { c1, c2 } = spots[weightedPick(weights)];
    const sides = wallSides(c1, c2);
    portals.push({
      cell1: c1, cell2: c2, a1, a2,
      side: sides[Math.floor(Math.random() * sides.length)], // the side the hole sits against
      steps1: stepsFrom(m1, c1),
      steps2: stepsFrom(m2, c2),
    });
  }

  // Each part of the true route has a decent length: to the right hole, across layer 2, and
  // from the last ramp to the goal.
  const right = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
  const exit = portals.find((p) => p.a1 === 'goal');
  const [minLeg1, minLeg2] = layout.minLeg;
  if (fromStart[right.cell1] < minLeg1 || right.steps2[exit.cell2] < minLeg2 || exit.steps1[goal] < minLeg1) return null;

  return { size, size2, mazes: [m1, m2], start, goal, cornerGoal: layout.goal === 'corner', portals, area1, area2, areas1, areas2 };
}

// Scores a finished layout, as in the square game. Higher is better:
//   * more of both layers is useful: on a way between two of the start, the goal and the portals,
//   * more of each layer gets crossed on the quickest ways between those. Layer 2 counts double,
//     so ramps close together don't leave most of it empty,
//   * the true route is long (start -> right hole, across layer 2, up to the goal),
//   * the right hole isn't simply the one nearest the start.
function scoreTriangleLayout(world) {
  const [m1, m2] = world.mazes;
  const keys1 = [world.start, world.goal, ...world.portals.map((p) => p.cell1)];
  const keys2 = world.portals.map((p) => p.cell2);
  const cells1 = m1.links.length;
  const cells2 = m2.links.length;
  const useful = (m, keys) => m.links.length - skippedCells(m, keys).size;
  const crossed = (m, keys) => {
    const set = new Set();
    keys.forEach((a, i) => {
      const steps = stepsFrom(m, a);
      for (const b of keys.slice(i + 1)) {
        if (steps[b] === Infinity) continue; // in different areas
        routeBetween(m, a, b).forEach((c) => set.add(c));
      }
    });
    return set.size;
  };
  const usefulShare = (useful(m1, keys1) + useful(m2, keys2)) / (cells1 + cells2);
  const crossed1 = crossed(m1, keys1) / cells1;
  const crossed2 = crossed(m2, keys2) / cells2;

  const right = world.portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
  const exit = world.portals.find((p) => p.a1 === 'goal');
  const fromStart = stepsFrom(m1, world.start);
  const parts = [fromStart[right.cell1], right.steps2[exit.cell2], exit.steps1[world.goal]];
  const routeLength = parts.reduce((a, b) => a + b, 0);

  const startHoles = world.portals.filter((p) => p.a1 === 'start').sort((a, b) => fromStart[a.cell1] - fromStart[b.cell1]);
  const rightIsNearest = startHoles.length > 1 && startHoles[0] === right;

  return {
    usefulShare, crossed1, crossed2, routeLength, parts, rightIsNearest,
    total: usefulShare * 100 + crossed1 * 50 + crossed2 * 100 + routeLength - (rightIsNearest ? 15 : 0),
  };
}

return {
  cellId, cellAt, cornersOf, middleCells,
  generateTriangleMaze, generateTriangleLayers, hallways, middleOf, neighbourIds, wallPiece, wallsOf,
  stepLength: SIDE / 2, // how far one step from cell to cell goes, roughly, in hallway widths
  layouts: TRIANGLE_LAYOUTS, layerGap: TRIANGLE_LAYER_GAP,
};
})();