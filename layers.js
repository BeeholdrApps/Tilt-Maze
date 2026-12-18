// =============================================================================
// layers.js — builds the whole maze, with one layer (generateSingleLayer) or
// two (generateTwoLayers).
//
// One layer is a regular maze. The rest of this file is for two layers.
//
// Two-layer layout: layer 2 is smaller and sits centered directly under layer 1, with
// its grid lined up with layer 1's. So layer 2 cell (r, c) is exactly under
// layer 1 cell (r + inset, c + inset).
//
// Each layer is cut into areas that can't reach each other on that layer.
// Portals join them: every portal is one spot shared by both layers, a hole
// on layer 1 and a pad on layer 2. Entering it on either layer takes you to
// the other layer. The plans below say which areas get joined.
// =============================================================================

// A regular maze: one route from the start to the finish, dead ends everywhere
// else, and no holes. The finish is the cell farthest from the start by path
// (generateMaze already picks it).
function generateSingleLayer(size) {
  // maze.lastCells: the last 2 cells on the route before the goal. One of them
  // gets a pitfall (see obstacles.js), so at least one needs a wall to put it by.
  // Hardly any maze fails that, so this nearly always works the first time.
  let maze;
  do {
    maze = generateMaze(size);
    maze.route = routeCells(maze, maze.start, maze.goal);
    maze.lastCells = maze.route.slice(1, -1).slice(-2);
  } while (!maze.lastCells.some(({ r, c }) => pitSpotsInCell(maze, r, c).length));
  const { start, goal } = maze;
  // Cells that obstacles must keep clear of.
  maze.avoid = new Set([start, goal].map((p) => p.r + ',' + p.c));
  maze.holes = [];
  return { mazes: [maze], start, goal, portals: [] };
}

// The cells on the shortest route between two cells, in order, with both ends.
function routeCells(maze, from, to) {
  const dist = distancesFrom(maze, from);
  const steps = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const cells = [{ r: to.r, c: to.c }];
  while (dist[cells[0].r][cells[0].c] > 0) { // walk back from the end
    const { r, c } = cells[0];
    const back = Object.keys(steps).find((d) =>
      canMove(maze, r, c, d) && dist[r + steps[d][0]][c + steps[d][1]] === dist[r][c] - 1);
    cells.unshift({ r: r + steps[back][0], c: c + steps[back][1] });
  }
  return cells;
}

// The shape of a two-layer maze is set by its plan. Each portal joins a layer 1 area
// to a layer 2 area. This is the full plan:
//
//   start --hole--> trap   A dead end: the only way out is back up.
//   start --hole--> loop   The big section of layer 2. Two holes lead into
//   start --hole--> loop   it, so you can drop in one and come back up the other...
//   side  <--pad--- loop   ...or come up into a side area of layer 1 that is
//                          still cut off from the goal.
//   start --hole--> route  The one right hole.
//   goal  <--pad--- route  Its section leads up to the goal area.
//
// So the start area has 4 holes, and only one of them leads toward the goal.
// Smaller mazes don't have room for all that, so their plans leave parts out.
const LAYER_PLANS = {
  full: {
    layer1Areas: ['start', 'side', 'goal'],
    layer2Areas: ['trap', 'route', 'loop'], // smallest first
    portals: [
      ['start', 'trap'],
      ['start', 'loop'],
      ['start', 'loop'],
      ['start', 'route'],
      ['side', 'loop'],
      ['goal', 'route'],
    ],
  },
  // No side area: 4 holes in the start area.
  noSide: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['trap', 'route', 'loop'],
    portals: [['start', 'trap'], ['start', 'loop'], ['start', 'loop'], ['start', 'route'], ['goal', 'route']],
  },
  // No dead end: the right hole, and two holes that lead to each other.
  loopOnly: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['route', 'loop'],
    portals: [['start', 'loop'], ['start', 'loop'], ['start', 'route'], ['goal', 'route']],
  },
  // No loop: the right hole and a dead end.
  trapOnly: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['trap', 'route'],
    portals: [['start', 'trap'], ['start', 'route'], ['goal', 'route']],
  },
  // Just the right hole.
  single: {
    layer1Areas: ['start', 'goal'],
    layer2Areas: ['route'],
    portals: [['start', 'route'], ['goal', 'route']],
  },
};

// Which plans each maze size uses (one is picked at random for each maze), and the
// smallest allowed layer 1 area and layer 2 section, in cells. `candidates` is how many
// layouts are built per maze before the best one is kept (more = better use of the
// maze, but slower to start). In a small maze every cell counts, and they're quick to
// build, so those get more. `loops` is whether big unused branches are joined up into
// loops, which takes out walls. The smallest mazes have none to spare. Sizes that aren't listed only come with one layer.
const LAYER_LAYOUTS = {
  5: { plans: ['single'], minAreaCells: 6, minSectionCells: 4, candidates: 400, loops: false },
  6: { plans: ['trapOnly'], minAreaCells: 8, minSectionCells: 4, candidates: 300, loops: false },
  7: { plans: ['loopOnly', 'trapOnly'], minAreaCells: 9, minSectionCells: 5, candidates: 150, loops: true },
  8: { plans: ['noSide'], minAreaCells: 10, minSectionCells: 5, candidates: 80, loops: true },
  9: { plans: ['full'], minAreaCells: 10, minSectionCells: 7, candidates: 60, loops: true },
  10: { plans: ['full'], minAreaCells: 12, minSectionCells: 8, candidates: 60, loops: true },
};

// Layer 2 is one cell smaller on every side, so it sits centered under layer 1.
function layer2Size(size) {
  return size - 2;
}

// Builds several complete layouts and keeps the best one (see scoreLayout):
// the one where the most of the maze matters and the right route is longest.
function generateTwoLayers(size, opts) {
  const layout = LAYER_LAYOUTS[size];
  for (const name of shuffle(layout.plans)) {
    let best = null;
    let found = 0;
    for (let attempt = 0; attempt < 5000 && found < layout.candidates; attempt++) {
      const world = tryGenerateTwoLayers(size, opts, layout, LAYER_PLANS[name]);
      if (!world) continue;
      found++;
      world.score = scoreLayout(world);
      if (!best || world.score.total > best.score.total) best = world;
    }
    if (best) return best;
  }
  throw new Error('Could not build a two-layer maze of size ' + size + '.');
}

function tryGenerateTwoLayers(size, opts, layout, plan) {
  const n1 = size;
  const n2 = layer2Size(size);
  const inset = (n1 - n2) / 2;
  const start = { r: 0, c: 0 };

  // --- Layer 1: cut into areas; the start cell's area is 'start' ------------
  const m1 = generateMaze(n1);
  const total1 = n1 * n1;
  const lab1 = splitMaze(m1, plan.layer1Areas.length - 1, (lab) =>
    lab.sizes[lab.id[start.r][start.c]] >= 0.3 * total1 &&
    lab.sizes.every((cells) => cells >= layout.minAreaCells));
  if (!lab1) return null;

  const area1 = {}; // name -> region number on layer 1
  const startRegion = lab1.id[start.r][start.c];
  area1.start = startRegion;
  const others1 = shuffle(lab1.sizes.map((_, i) => i).filter((i) => i !== startRegion));
  plan.layer1Areas.filter((a) => a !== 'start').forEach((name, i) => { area1[name] = others1[i]; });

  // --- Layer 2: cut into sections. The plan lists them smallest first --------
  const m2 = generateMaze(n2);
  const lab2 = splitMaze(m2, plan.layer2Areas.length - 1, (lab) =>
    Math.min(...lab.sizes) >= layout.minSectionCells &&
    Math.max(...lab.sizes) >= 0.35 * m2.cellCount);
  if (!lab2) return null;

  const bySize = lab2.sizes.map((size, i) => ({ size, i })).sort((a, b) => a.size - b.size);
  const area2 = {}; // name -> region number on layer 2
  plan.layer2Areas.forEach((name, i) => { area2[name] = bySize[i].i; });

  // --- Place the portals ------------------------------------------------------
  // A portal spot is a layer 1 cell above layer 2. The hole sits off-center,
  // pushed up against a solid wall, so the ball can roll past on the open
  // side. That wall has to be there on BOTH layers, since the pad on layer 2
  // is in the very same spot. Portals in the same area stay at least 3 steps
  // apart, and no two portals are in touching cells.
  const portals = [];

  // Directions from the cell centre toward a solid wall on both layers.
  function wallSides(r, c) {
    const r2 = r - inset, c2 = c - inset;
    return ['up', 'down', 'left', 'right'].filter((d) =>
      !canMove(m1, r, c, d) && !canMove(m2, r2, c2, d));
  }

  function canUse(r, c, a1, a2) {
    if (lab1.id[r][c] !== area1[a1]) return false;
    if (Math.max(r - start.r, c - start.c) <= 1) return false; // not right by the start
    const r2 = r - inset, c2 = c - inset;
    if (lab2.id[r2][c2] !== area2[a2]) return false;
    if (!wallSides(r, c).length) return false;
    for (const p of portals) {
      if (Math.max(Math.abs(p.r - r), Math.abs(p.c - c)) <= 1) return false;
      if (p.a1 === a1 && p.dist1[r][c] < 3) return false;
      if (p.a2 === a2 && p.dist2[r2][c2] < 3) return false;
    }
    return true;
  }

  for (const [a1, a2] of plan.portals) {
    const spots = [];
    for (let r = inset; r < inset + n2; r++) {
      for (let c = inset; c < inset + n2; c++) {
        if (canUse(r, c, a1, a2)) spots.push({ r, c });
      }
    }
    if (!spots.length) return null;
    // Prefer the end of a branch (on either layer), so that going down a
    // branch has a purpose: dead ends are 3 times as likely to be picked.
    const weights = spots.map(({ r, c }) =>
      1 + (isDeadEnd(m1, r, c) ? 2 : 0) + (isDeadEnd(m2, r - inset, c - inset) ? 2 : 0));
    const { r, c } = spots[weightedPick(weights)];
    const sides = wallSides(r, c);
    const side = sides[Math.floor(Math.random() * sides.length)];
    portals.push({
      r, c, a1, a2,
      dx: side === 'left' ? -1 : side === 'right' ? 1 : 0,
      dy: side === 'up' ? -1 : side === 'down' ? 1 : 0,
      dist1: distancesFrom(m1, { r, c }),
      dist2: distancesFrom(m2, { r: r - inset, c: c - inset }),
    });
  }

  // --- Goal: the cell in the goal area farthest from its portals -------------
  const goalPortals = portals.filter((p) => p.a1 === 'goal');
  let goal = null;
  let best = 2; // at least 3 steps away
  for (let r = 0; r < n1; r++) {
    for (let c = 0; c < n1; c++) {
      if (lab1.id[r][c] !== area1.goal) continue;
      const d = Math.min(...goalPortals.map((p) => p.dist1[r][c]));
      if (d > best) { best = d; goal = { r, c }; }
    }
  }
  if (!goal) return null;

  // Turn big branches that lead nowhere into loops (alternative routes).
  if (layout.loops && opts.loopBranchMinCells > 0) {
    loopBigBranches(m1, [start, goal, ...portals], lab1.id, opts.loopBranchMinCells);
    loopBigBranches(m2, portals.map((p) => ({ r: p.r - inset, c: p.c - inset })), lab2.id, opts.loopBranchMinCells);
  }

  for (const p of portals) {
    delete p.dist1;
    delete p.dist2;
  }

  // The correct route on each layer: start -> right hole, across layer 2, then
  // up the last pad to the goal.
  const rightHole = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
  const lastPad = portals.find((p) => p.a1 === 'goal');
  const below = (p) => ({ r: p.r - inset, c: p.c - inset });
  m1.route = [...routeCells(m1, start, rightHole), ...routeCells(m1, lastPad, goal)];
  m2.route = routeCells(m2, below(rightHole), below(lastPad));

  // Cells that obstacles must keep clear of.
  m1.start = start;
  m1.goal = goal;
  m1.avoid = new Set([start, goal, ...portals].map((p) => p.r + ',' + p.c));
  m2.avoid = new Set(portals.map((p) => (p.r - inset) + ',' + (p.c - inset)));

  // The holes (layer 1) and pads (layer 2), with the wall side each one is on.
  m1.holes = portals.map(({ r, c, dx, dy }) => ({ r, c, dx, dy }));
  m2.holes = portals.map((p) => ({ ...below(p), dx: p.dx, dy: p.dy }));

  // The last cells before the goal, where a pitfall goes if one fits.
  m1.lastCells = routeCells(m1, lastPad, goal).slice(1, -1).slice(-2);
  m2.lastCells = [];

  return { mazes: [m1, m2], inset, start, goal, portals, area1, area2, regions1: lab1, regions2: lab2 };
}

// -----------------------------------------------------------------------------
// Judging a layout
// -----------------------------------------------------------------------------
// The player can see the whole layer they're on, so any branch that doesn't
// lead to something (the start, the finish, a hole or a pad) will simply be
// ignored. "Useful" cells are the ones on a path between two of those points.
// Returns how many cells of the maze are useful.
function usefulCells(maze, keyCells) {
  const skipped = skippableCells(maze, keyCells);
  return skipped.reduce((n, row) => n + row.filter((s) => !s).length, 0);
}

// Marks (true) every cell that's NOT useful: it sits in a branch that leads to
// nothing. Found by repeatedly trimming dead ends that hold no key point.
function skippableCells(maze, keyCells) {
  const isKey = new Set(keyCells.map((k) => k.r + ',' + k.c));
  const dirs = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const degree = [];
  const removed = [];
  const queue = [];
  for (let r = 0; r < maze.size; r++) {
    degree.push([]);
    removed.push(new Array(maze.size).fill(false));
    for (let c = 0; c < maze.size; c++) {
      degree[r][c] = Object.keys(dirs).filter((d) => canMove(maze, r, c, d)).length;
      if (degree[r][c] <= 1 && !isKey.has(r + ',' + c)) queue.push({ r, c });
    }
  }
  // Keep trimming dead-end cells that hold nothing; what's left is useful.
  while (queue.length) {
    const { r, c } = queue.pop();
    if (removed[r][c]) continue;
    removed[r][c] = true;
    for (const d in dirs) {
      if (!canMove(maze, r, c, d)) continue;
      const nr = r + dirs[d][0], nc = c + dirs[d][1];
      if (removed[nr][nc]) continue;
      degree[nr][nc]--;
      if (degree[nr][nc] <= 1 && !isKey.has(nr + ',' + nc)) queue.push({ r: nr, c: nc });
    }
  }
  return removed;
}

// Big unused branches get a second way in: a wall at their far end is opened
// onto a useful hallway of the same area. The branch becomes a loop, an
// alternative route the player has to weigh up, instead of a dead end they'd
// skip. Only areas with 2+ key points are touched (a trap or side area with a
// single pad is a dead end on purpose), walls around portals are left alone,
// openings never join two different areas, and they never leave an empty room.
function loopBigBranches(maze, keyCells, regionId, minPiece) {
  const dirs = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const n = maze.size;
  const keyCount = {};
  for (const k of keyCells) keyCount[regionId[k.r][k.c]] = (keyCount[regionId[k.r][k.c]] || 0) + 1;
  const isKey = new Set(keyCells.map((k) => k.r + ',' + k.c));
  const hopeless = new Set(); // branches that can't be joined to anything

  for (let round = 0; round < 40; round++) {
    const skipped = skippableCells(maze, keyCells);

    // Group skipped cells into branches; find the biggest one worth fixing.
    const seen = skipped.map((row) => row.map(() => false));
    let target = null;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!skipped[r][c] || seen[r][c]) continue;
        const cells = [];
        const stack = [{ r, c }];
        seen[r][c] = true;
        while (stack.length) {
          const cell = stack.pop();
          cells.push(cell);
          for (const d in dirs) {
            if (!canMove(maze, cell.r, cell.c, d)) continue;
            const nr = cell.r + dirs[d][0], nc = cell.c + dirs[d][1];
            if (skipped[nr][nc] && !seen[nr][nc]) { seen[nr][nc] = true; stack.push({ r: nr, c: nc }); }
          }
        }
        const id = cells[0].r + ',' + cells[0].c + ':' + cells.length;
        if (cells.length < minPiece || hopeless.has(id)) continue;
        if ((keyCount[regionId[cells[0].r][cells[0].c]] || 0) < 2) continue;
        if (!target || cells.length > target.cells.length) target = { cells, id };
      }
    }
    if (!target) return;

    // How deep is each cell in the branch (steps from where it joins the useful part)?
    const inBranch = new Set(target.cells.map((p) => p.r + ',' + p.c));
    const depth = {};
    const queue = [];
    for (const p of target.cells) {
      for (const d in dirs) {
        if (!canMove(maze, p.r, p.c, d)) continue;
        const nr = p.r + dirs[d][0], nc = p.c + dirs[d][1];
        if (!inBranch.has(nr + ',' + nc)) { depth[p.r + ',' + p.c] = 0; queue.push(p); }
      }
    }
    while (queue.length) {
      const p = queue.shift();
      for (const d in dirs) {
        if (!canMove(maze, p.r, p.c, d)) continue;
        const nr = p.r + dirs[d][0], nc = p.c + dirs[d][1];
        const key = nr + ',' + nc;
        if (inBranch.has(key) && depth[key] === undefined) { depth[key] = depth[p.r + ',' + p.c] + 1; queue.push({ r: nr, c: nc }); }
      }
    }

    // Open the wall from the deepest possible cell onto a useful cell of the same area.
    let best = null;
    for (const p of target.cells) {
      if (isKey.has(p.r + ',' + p.c)) continue;
      for (const d in dirs) {
        if (canMove(maze, p.r, p.c, d)) continue;
        const nr = p.r + dirs[d][0], nc = p.c + dirs[d][1];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue; // outer wall
        if (skipped[nr][nc] || isKey.has(nr + ',' + nc)) continue;
        if (regionId[nr][nc] !== regionId[p.r][p.c]) continue;
        if (wouldLeaveRoom(maze, p.r, p.c, d)) continue;
        const dp = depth[p.r + ',' + p.c] + Math.random() * 0.5; // random tie-break
        if (!best || dp > best.depth) best = { r: p.r, c: p.c, d, depth: dp };
      }
    }
    if (!best) { hopeless.add(target.id); continue; }
    openWall(maze, best.r, best.c, best.d);
  }
}

// Would opening this wall leave an empty room (2 x 2 cells with no wall between them)?
// That's the case if one of its ends has no other wall attached.
function wouldLeaveRoom(maze, r, c, dir) {
  const { h, v, size } = maze;
  const wallsAt = (line, col) =>
    (col > 0 && h[line][col - 1] ? 1 : 0) + (col < size && h[line][col] ? 1 : 0) +
    (line > 0 && v[line - 1][col] ? 1 : 0) + (line < size && v[line][col] ? 1 : 0);
  const ends = {
    up: [[r, c], [r, c + 1]],
    down: [[r + 1, c], [r + 1, c + 1]],
    left: [[r, c], [r + 1, c]],
    right: [[r, c + 1], [r + 1, c + 1]],
  };
  return ends[dir].some(([line, col]) => wallsAt(line, col) <= 1);
}

function openWall(maze, r, c, dir) {
  if (dir === 'up') maze.h[r][c] = false;
  if (dir === 'down') maze.h[r + 1][c] = false;
  if (dir === 'left') maze.v[r][c] = false;
  if (dir === 'right') maze.v[r][c + 1] = false;
}

// How many cells are on the shortest way between two of the key cells. Unlike
// usefulCells, this leaves out loops, since the player can ignore the longer side.
function crossedCells(maze, keyCells) {
  const crossed = new Set();
  keyCells.forEach((a, i) => {
    const dist = distancesFrom(maze, a);
    for (const b of keyCells.slice(i + 1)) {
      if (dist[b.r][b.c] === Infinity) continue; // in different areas
      for (const p of routeCells(maze, a, b)) crossed.add(p.r + ',' + p.c);
    }
  });
  return crossed.size;
}

// Scores a finished layout. Higher is better:
//   * more of both layers is useful (see usefulCells),
//   * more of each layer gets crossed (see crossedCells). Layer 2 counts double. It's
//     smaller, so pads close together would leave much of it empty,
//   * the correct route is long (start -> right hole, across layer 2, up to the finish),
//   * the right hole isn't simply the one closest to the start.
function scoreLayout(world) {
  const [m1, m2] = world.mazes;
  const inset = world.inset;
  const below = (p) => ({ r: p.r - inset, c: p.c - inset });

  const keys1 = [world.start, world.goal, ...world.portals];
  const keys2 = world.portals.map(below);
  const usefulShare = (usefulCells(m1, keys1) + usefulCells(m2, keys2)) / (m1.cellCount + m2.cellCount);
  const crossed1 = crossedCells(m1, keys1) / m1.cellCount;
  const crossed2 = crossedCells(m2, keys2) / m2.cellCount;

  const fromStart = distancesFrom(m1, world.start);
  const right = world.portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
  const exit = world.portals.find((p) => p.a1 === 'goal');
  const routeLength = fromStart[right.r][right.c]
    + distancesFrom(m2, below(right))[exit.r - inset][exit.c - inset]
    + distancesFrom(m1, exit)[world.goal.r][world.goal.c];

  const startHoles = world.portals.filter((p) => p.a1 === 'start')
    .sort((a, b) => fromStart[a.r][a.c] - fromStart[b.r][b.c]);
  const rightIsNearest = startHoles[0] === right;

  return {
    usefulShare,
    crossed1,
    crossed2,
    routeLength,
    rightIsNearest,
    total: usefulShare * 100 + crossed1 * 50 + crossed2 * 100 + routeLength - (rightIsNearest ? 15 : 0),
  };
}

function isDeadEnd(maze, r, c) {
  return ['up', 'down', 'left', 'right'].filter((d) => canMove(maze, r, c, d)).length === 1;
}

// Picks an index at random, with higher weights more likely.
function weightedPick(weights) {
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll < 0) return i;
  }
  return weights.length - 1;
}

// Adds walls back into a perfect maze to cut it into (cuts + 1) parts that
// can't reach each other. Tries random cuts until `accept(labels)` is happy.
function splitMaze(maze, cuts, accept) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const closed = shuffle(openings(maze)).slice(0, cuts);
    closed.forEach((o) => setWall(maze, o, true));
    const labels = labelRegions(maze);
    if (accept(labels)) return labels;
    closed.forEach((o) => setWall(maze, o, false));
  }
  return null;
}

// Every opening between two neighbouring cells.
function openings(maze) {
  const list = [];
  for (let r = 0; r < maze.size; r++) {
    for (let c = 0; c < maze.size; c++) {
      if (canMove(maze, r, c, 'right')) list.push({ r, c, dir: 'right' });
      if (canMove(maze, r, c, 'down')) list.push({ r, c, dir: 'down' });
    }
  }
  return list;
}

function setWall(maze, o, present) {
  if (o.dir === 'right') maze.v[o.r][o.c + 1] = present;
  else maze.h[o.r + 1][o.c] = present;
}

// Gives every cell a region number; cells that can reach each other share one.
// Cells outside the maze's shape get -1.
function labelRegions(maze) {
  const id = [];
  for (let r = 0; r < maze.size; r++) id.push(new Array(maze.size).fill(-1));
  const sizes = [];
  for (let r = 0; r < maze.size; r++) {
    for (let c = 0; c < maze.size; c++) {
      if (id[r][c] !== -1 || !inShape(maze, r, c)) continue;
      const region = sizes.length;
      const dist = distancesFrom(maze, { r, c });
      let size = 0;
      for (let rr = 0; rr < maze.size; rr++) {
        for (let cc = 0; cc < maze.size; cc++) {
          if (dist[rr][cc] !== Infinity) { id[rr][cc] = region; size++; }
        }
      }
      sizes.push(size);
    }
  }
  return { id, sizes };
}

// Steps from `from` to every cell. Cells it can't reach get Infinity.
function distancesFrom(maze, from) {
  const dist = [];
  for (let r = 0; r < maze.size; r++) dist.push(new Array(maze.size).fill(-1));
  dist[from.r][from.c] = 0;
  const queue = [from];
  const steps = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  while (queue.length) {
    const cell = queue.shift();
    for (const dir in steps) {
      if (!canMove(maze, cell.r, cell.c, dir)) continue;
      const nr = cell.r + steps[dir][0];
      const nc = cell.c + steps[dir][1];
      if (dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[cell.r][cell.c] + 1;
      queue.push({ r: nr, c: nc });
    }
  }
  for (const row of dist) for (let i = 0; i < row.length; i++) if (row[i] === -1) row[i] = Infinity;
  return dist;
}

