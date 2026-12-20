// =============================================================================
// powerups.js — decides WHERE the Wrecking Ball power-ups go in a maze, and which walls each one cracks.
//
// They're a reward for exploring, so they go where the player never has to be: at the
// end of branches that lead nowhere, and in the parts of layer 2 that don't lead to the
// finish. What a power-up does is in game.js.
//
// With two layers, power-ups and the walls they crack can each be on either layer. That's
// what the levels use. `powerUpAnyLayer: false` keeps them on layer 2 (an earlier version).
//
// The levels have their power-ups saved in level-data.js. This is for random mazes, and
// for building new levels.
// =============================================================================
'use strict';

// Steps from one cell ({ layer, r, c }) to every cell of the whole maze: steps[layer][r][c].
// Going through a hole or pad counts as one step.
function stepsInWorld(world, from) {
  const steps = world.mazes.map((m) => Array.from({ length: m.size }, () => new Array(m.size).fill(Infinity)));
  steps[from.layer][from.r][from.c] = 0;
  const queue = [from];
  while (queue.length) {
    const cell = queue.shift();
    for (const next of nextCells(world, cell)) {
      if (steps[next.layer][next.r][next.c] !== Infinity) continue;
      steps[next.layer][next.r][next.c] = steps[cell.layer][cell.r][cell.c] + 1;
      queue.push(next);
    }
  }
  return steps;
}

// The cells one step away, on the same layer or through a hole or pad.
function nextCells(world, { layer, r, c }) {
  const dirs = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const cells = Object.keys(dirs).filter((d) => canMove(world.mazes[layer], r, c, d))
    .map((d) => ({ layer, r: r + dirs[d][0], c: c + dirs[d][1] }));
  if (portalAt(world, layer, r, c)) {
    const shift = layer === 0 ? -1 : 1; // layer 2 is one cell smaller on every side
    cells.push({ layer: 1 - layer, r: r + shift, c: c + shift });
  }
  return cells;
}

function portalAt(world, layer, r, c) {
  return world.portals.some((p) => p.r - layer === r && p.c - layer === c);
}

// A power-up near the finish would be pointless, so the detour has to leave the route
// around the middle at the latest. (If a maze has no such spot, the earliest one will do.)
const LATEST_POWER_UP = 0.6;

function earlySpots(spots) {
  const early = spots.filter((s) => s.along <= LATEST_POWER_UP);
  const earliest = Math.min(...spots.map((s) => s.along));
  return early.length ? early : spots.filter((s) => s.along === earliest);
}

// How many extra steps it takes to fetch something from a cell on the way to the finish.
function detourTo(world, { layer, r, c }) {
  const steps = stepsInWorld(world, { layer, r, c });
  return steps[0][world.start.r][world.start.c] + steps[0][world.goal.r][world.goal.c] -
    stepsInWorld(world, { layer: 0, ...world.start })[0][world.goal.r][world.goal.c];
}

// Every possible spot for a power-up: off the route, and not in the cell of a hole or pad.
// A pitfall is fine, since the power-up takes its place.
//   detour:  how many extra steps it takes to get there and back on track
//   end:     true if it's the far end of the detour, such as a dead end
//   along:   where the detour leaves the route: 0 = at the start, 1 = at the finish
//   section: true if it's in a part of layer 2 that the way to the finish never touches
function powerUpSpots(world) {
  const fromStart = stepsInWorld(world, { layer: 0, ...world.start });
  const fromGoal = stepsInWorld(world, { layer: 0, ...world.goal });
  const shortest = fromStart[0][world.goal.r][world.goal.c];
  const detourOf = ({ layer, r, c }) => fromStart[layer][r][c] + fromGoal[layer][r][c] - shortest;

  const spots = [];
  world.mazes.forEach((m, layer) => {
    const onRoute = [];
    for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) {
      if (detourOf({ layer, r, c }) === 0) onRoute.push({ r, c });
    }
    const reach = onRoute.map((cell) => distancesFrom(m, cell)); // which cells connect to the route
    for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) {
      const cell = { layer, r, c };
      const detour = detourOf(cell);
      if (detour < 2 || detour === Infinity) continue;
      if (layer === 0 && ((r === world.start.r && c === world.start.c) || (r === world.goal.r && c === world.goal.c))) continue;
      if (portalAt(world, layer, r, c)) continue;
      const end = nextCells(world, cell).every((next) => detourOf(next) <= detour);
      const along = (fromStart[layer][r][c] - detour / 2) / shortest;
      spots.push({ ...cell, detour, end, along, section: layer === 1 && reach.every((dist) => dist[r][c] === Infinity) });
    }
  });
  return spots;
}

// The holes and pads on the shortest way from a power-up to a wall it cracks, as numbers in
// world.portals, in order. null if there's no way to get there.
function portalsTo(world, powerUp, wall) {
  const steps = stepsInWorld(world, powerUp);
  const stepsTo = (cell) => steps[cell.layer][cell.r][cell.c];
  const [a, b] = cellsBeside(wall).map((p) => ({ layer: wall.layer, ...p }));
  let cell = stepsTo(b) < stepsTo(a) ? b : a;
  if (stepsTo(cell) === Infinity) return null;
  const passed = [];
  while (stepsTo(cell) > 0) { // walk back from the wall
    const before = nextCells(world, cell).find((next) => stepsTo(next) === stepsTo(cell) - 1);
    if (before.layer !== cell.layer) {
      passed.unshift(world.portals.findIndex((p) => p.r - before.layer === before.r && p.c - before.layer === before.c));
    }
    cell = before;
  }
  return passed;
}

// Picks the power-ups for a random maze.
function placePowerUps(world, options) {
  const size = world.mazes[0].size;
  const all = shuffle(powerUpSpots(world));
  const anyLayer = options.powerUpAnyLayer || world.mazes.length === 1;
  const below = anyLayer ? [] : all.filter((s) => s.layer === 1);
  const spots = earlySpots(below.length ? below : all); // layer 2 if it has to be (and it has a free spot)
  // First the ends of branches, and if it has to be layer 2, the parts away from the route.
  const rank = (s) => (s.end ? 0 : 4) + (s.section || anyLayer ? 0 : 2) + (s.detour >= 4 ? 0 : 1);
  const list = spots.sort((a, b) => rank(a) - rank(b));

  // Each spot in turn, as long as it's far enough from the ones picked so far. A spot without a
  // good wall to crack is passed over, so every power-up has a real shortcut.
  const picked = [];
  for (const spot of list) {
    if (picked.length === options.powerUpCount[size]) break;
    if (!picked.every((p) => p.layer !== spot.layer || Math.abs(p.r - spot.r) + Math.abs(p.c - spot.c) >= size / 2)) continue;
    const powerUp = { layer: spot.layer, r: spot.r, c: spot.c, walls: [] };
    powerUp.walls = pickWalls(world, powerUp, picked.flatMap((q) => q.walls), options);
    if (powerUp.walls.length) picked.push(powerUp);
  }
  return picked;
}

// =============================================================================
// Triangle and circle mazes: the same rules, with cells numbered as in triangle.js and
// circle.js (`shape` is TRIANGLE or CIRCLE). A wall is { layer, a, b }: the side between cells
// a and b (a < b). Distances are measured in hallway widths, as for their obstacles. Both
// versions work as in the square mazes: walls on the power-up's own layer (Level 1 and random
// mazes), or `options.powerUpAnyLayer` (Level 2) for power-ups and walls on either layer.
// `size` is the square maze size with about as much floor (see equivalentSize in game.js):
// it picks the time, how many power-ups there are, and how many walls each one cracks.
// =============================================================================

// Steps from a cell to every cell of the whole maze: steps[layer][id]. Going through a hole or
// pad counts as one step.
function shapeSteps(world, from) {
  const steps = world.mazes.map((m) => new Array(m.links.length).fill(Infinity));
  steps[from.layer][from.id] = 0;
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    for (const next of shapeNext(world, cell)) {
      if (steps[next.layer][next.id] !== Infinity) continue;
      steps[next.layer][next.id] = steps[cell.layer][cell.id] + 1;
      queue.push(next);
    }
  }
  return steps;
}

function shapeNext(world, { layer, id }) {
  const cells = world.mazes[layer].links[id].map((next) => ({ layer, id: next }));
  for (const p of world.portals) {
    if (layer === 0 && p.cell1 === id) cells.push({ layer: 1, id: p.cell2 });
    if (layer === 1 && p.cell2 === id) cells.push({ layer: 0, id: p.cell1 });
  }
  return cells;
}

// How many extra steps it takes to fetch a power-up from the way to the finish.
function shapeDetourTo(world, powerUp) {
  const steps = shapeSteps(world, powerUp);
  return steps[0][world.start] + steps[0][world.goal] - shapeSteps(world, { layer: 0, id: world.start })[0][world.goal];
}

function placeShapePowerUps(world, shape, size, options) {
  const fromStart = shapeSteps(world, { layer: 0, id: world.start });
  const fromGoal = shapeSteps(world, { layer: 0, id: world.goal });
  const shortest = fromStart[0][world.goal];
  const detourOf = ({ layer, id }) => fromStart[layer][id] + fromGoal[layer][id] - shortest;
  const portalCell = (layer, id) => world.portals.some((p) => (layer === 0 ? p.cell1 : p.cell2) === id);

  // Every possible spot, as in powerUpSpots.
  const spots = [];
  world.mazes.forEach((m, layer) => {
    const routeCells = m.links.map((_, id) => id).filter((id) => detourOf({ layer, id }) === 0);
    // Cells that can reach the route on this layer.
    const linked = new Set(routeCells);
    for (const id of linked) for (const next of m.links[id]) linked.add(next);
    for (let id = 0; id < m.links.length; id++) {
      const cell = { layer, id };
      const detour = detourOf(cell);
      if (detour < 2 || detour === Infinity) continue;
      if (layer === 0 && (id === world.start || id === world.goal)) continue;
      if (portalCell(layer, id)) continue;
      const end = shapeNext(world, cell).every((next) => detourOf(next) <= detour);
      const along = (fromStart[layer][id] - detour / 2) / shortest;
      spots.push({ ...cell, detour, end, along, section: layer === 1 && !linked.has(id) });
    }
  });
  if (!spots.length) return [];

  const below = spots.filter((s) => s.layer === 1);
  const anyLayer = options.powerUpAnyLayer || world.mazes.length === 1;
  const list = earlySpots(shuffle(anyLayer || !below.length ? spots : below));
  const rank = (s) => (s.end ? 0 : 4) + (s.section || anyLayer ? 0 : 2) + (s.detour >= 4 / shape.stepLength ? 0 : 1);
  list.sort((a, b) => rank(a) - rank(b));

  // Each spot in turn, as long as it's far enough from the ones picked so far. A spot without a
  // good wall to crack is passed over, so every power-up has a real shortcut.
  const middle = (p) => shape.middleOf(world.mazes[p.layer], p.layer, p.id);
  const picked = [];
  for (const spot of list) {
    if (picked.length === options.powerUpCount[size]) break;
    if (!picked.every((p) => p.layer !== spot.layer ||
      Math.hypot(middle(p).x - middle(spot).x, middle(p).y - middle(spot).y) >= size / 2)) continue;
    const powerUp = { layer: spot.layer, id: spot.id, walls: [] };
    // In hallway widths, as findShapeShortcuts measures. The rules are those of pickWalls.
    const route = shortest * shape.stepLength;
    const least = Math.max(6, route * WALL_SAVES);
    powerUp.walls = findShapeShortcuts(world, shape, size, powerUp, picked.flatMap((q) => q.walls), options, least, LEAST_LEFT);
    if (!powerUp.walls.length) continue;
    powerUp.walls.forEach((w) => setOpen(world.mazes[w.layer], w.a, w.b, true));
    const trip = shapeSteps(world, { layer: 0, id: world.start })[powerUp.layer][powerUp.id] +
      shapeSteps(world, powerUp)[0][world.goal];
    powerUp.walls.forEach((w) => setOpen(world.mazes[w.layer], w.a, w.b, false));
    if (trip <= shortest * MOST_LEFT) picked.push(powerUp);
  }
  return picked;
}

// Opens or closes the wall between two cells of a layer.
function setOpen(m, a, b, open) {
  const key = Math.min(a, b) + '-' + Math.max(a, b);
  if (open) {
    m.open.add(key);
    m.links[a].push(b);
    m.links[b].push(a);
  } else {
    m.open.delete(key);
    m.links[a].splice(m.links[a].indexOf(b), 1);
    m.links[b].splice(m.links[b].indexOf(a), 1);
  }
}

// The holes and ramps on the shortest way from a power-up to a wall it cracks, as numbers in
// world.portals, in order. null if there's no way to get there.
function shapePortalsTo(world, powerUp, wall) {
  const steps = shapeSteps(world, powerUp);
  let cell = [wall.a, wall.b].map((id) => ({ layer: wall.layer, id }))
    .reduce((x, y) => (steps[y.layer][y.id] < steps[x.layer][x.id] ? y : x));
  if (steps[cell.layer][cell.id] === Infinity) return null;
  const passed = [];
  while (steps[cell.layer][cell.id] > 0) { // walk back from the wall
    const here = cell;
    const before = shapeNext(world, here).find((n) => steps[n.layer][n.id] === steps[here.layer][here.id] - 1);
    if (before.layer !== here.layer) {
      passed.unshift(world.portals.findIndex((p) => (before.layer === 0 ? p.cell1 : p.cell2) === before.id));
    }
    cell = before;
  }
  return passed;
}

// As findShortcuts, measured in hallway widths: `least` is how much shorter each wall makes the
// trip at least.
function findShapeShortcuts(world, shape, size, powerUp, used, options, least, share) {
  const wallLayers = options.powerUpAnyLayer ? world.mazes.map((_, i) => i) : [powerUp.layer];
  const step = shape.stepLength;
  const start = { layer: 0, id: world.start };
  const route = shapeSteps(world, start)[0][world.goal];
  const there = shapeSteps(world, start)[powerUp.layer][powerUp.id];
  const tripNow = () => there + shapeSteps(world, powerUp)[0][world.goal];
  const specialOf = (layer) => {
    const special = new Set(world.portals.map((p) => (layer === 0 ? p.cell1 : p.cell2)));
    if (layer === 0) { special.add(world.start); special.add(world.goal); }
    return special;
  };
  // How far the ball gets while the power lasts, at about 2 cells per second, with time to spare.
  const reach = powerUpSeconds(size, (tripNow() - route) * step) * 2 * 0.6;
  const middleOfWall = (w) => {
    const m = world.mazes[w.layer];
    const p = shape.middleOf(m, w.layer, w.a);
    const q = shape.middleOf(m, w.layer, w.b);
    return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
  };
  // The way to a wall on the other layer has to work with every wall still standing.
  const wholeSteps = shapeSteps(world, powerUp);
  const tripWhole = tripNow(); // with every wall standing

  const picked = [];
  while (picked.length < options.crackWalls[size]) {
    const before = tripNow();
    const stepsNow = shapeSteps(world, powerUp);
    let best = null;
    for (const layer of wallLayers) {
      const m = world.mazes[layer];
      const special = specialOf(layer);
      const steps = (layer === powerUp.layer ? stepsNow : wholeSteps)[layer];
      for (let a = 0; a < m.links.length; a++) {
        for (const b of shape.neighbourIds(m, a)) {
          if (b < a || b >= m.links.length || m.links[a].includes(b) || special.has(a) || special.has(b)) continue;
          // Not a side of the power-up's own cell: breaking out right where you pick it up is no fun.
          if (layer === powerUp.layer && (a === powerUp.id || b === powerUp.id)) continue;
          const wall = { layer, a, b };
          const away = Math.min(steps[a], steps[b]) * step;
          if (away > reach) continue;
          const mid = middleOfWall(wall);
          const near = [...picked, ...used].some((w) => w.layer === layer &&
            Math.hypot(middleOfWall(w).x - mid.x, middleOfWall(w).y - mid.y) < 1.5);
          if (near) continue;
          setOpen(m, a, b, true);
          const trip = tripNow();
          setOpen(m, a, b, false);
          if ((before - trip) * step < least || trip < route * share) continue; // too little or too much of a shortcut
          const score = Math.abs(trip / route - AIM_LEFT) + away * 0.01;
          if (best && score >= best.score) continue;
          if (picked.length) {
            // A real shortcut by itself too, not only together with the walls picked before it.
            for (const w of picked) setOpen(world.mazes[w.layer], w.a, w.b, false);
            setOpen(m, a, b, true);
            const alone = tripNow();
            setOpen(m, a, b, false);
            for (const w of picked) setOpen(world.mazes[w.layer], w.a, w.b, true);
            if ((tripWhole - alone) * step < least) continue;
          }
          if (layer !== powerUp.layer) {
            // Just one hole or ramp away, with the walls picked so far still standing.
            for (const w of picked) setOpen(world.mazes[w.layer], w.a, w.b, false);
            const way = shapePortalsTo(world, powerUp, wall);
            for (const w of picked) setOpen(world.mazes[w.layer], w.a, w.b, true);
            if (!way || way.length !== 1) continue;
          }
          best = { wall, score };
        }
      }
    }
    if (!best) break;
    picked.push(best.wall);
    setOpen(world.mazes[best.wall.layer], best.wall.a, best.wall.b, true); // the next one comes on top of this one
  }
  for (const w of picked) setOpen(world.mazes[w.layer], w.a, w.b, false);
  return picked;
}

// Is there a wall here? And puts one there, or takes it away.
const hasWall = (m, w) => (w.orient === 'h' ? m.h[w.line][w.cell] : m.v[w.cell][w.line]);
function putWall(m, w, present) {
  if (w.orient === 'h') m.h[w.line][w.cell] = present;
  else m.v[w.cell][w.line] = present;
}

// The two cells on either side of a wall.
function cellsBeside({ orient, line, cell }) {
  return orient === 'h' ? [{ r: line - 1, c: cell }, { r: line, c: cell }] : [{ r: cell, c: line - 1 }, { r: cell, c: line }];
}

// A breakable wall has to matter. Each one, by itself, saves at least this much of the normal route...
const WALL_SAVES = 0.2;
const wallMustSave = (route) => Math.max(6, Math.ceil(route * WALL_SAVES)); // (and never under 6 steps)
const MOST_LEFT = 0.75; // ...fetching the power-up and breaking its walls leaves at most this share of the route,
const LEAST_LEFT = 0.35; // and at least this share, so there's still a maze to play
const AIM_LEFT = 0.55;  // the share it aims for

// Picks the walls that a power-up cracks, on its own layer unless `options.powerUpAnyLayer`
// is on. A wall on the other layer is always just one hole or pad away.
// They're big shortcuts, as set by the rules above. A spot with no such wall gets none (and isn't
// used). Never a side of the power-up's own cell. `used` are the walls of the other power-ups.
function pickWalls(world, powerUp, used, options) {
  const route = stepsInWorld(world, { layer: 0, ...world.start })[0][world.goal.r][world.goal.c];
  const walls = findShortcuts(world, powerUp, used, options, wallMustSave(route), LEAST_LEFT);
  if (!walls.length) return [];
  // With its walls broken, fetching it has to pay off in a big way, detour included.
  walls.forEach((w) => putWall(world.mazes[w.layer], w, false));
  const trip = stepsInWorld(world, { layer: 0, ...world.start })[powerUp.layer][powerUp.r][powerUp.c] +
    stepsInWorld(world, powerUp)[0][world.goal.r][world.goal.c];
  walls.forEach((w) => putWall(world.mazes[w.layer], w, true));
  return trip <= route * MOST_LEFT ? walls : [];
}

// least: the fewest steps that each wall has to save
// share: how much of the normal route has to be left, at least
function findShortcuts(world, powerUp, used, options, least, share) {
  const size = world.mazes[0].size;
  const wallLayers = options.powerUpAnyLayer ? world.mazes.map((_, i) => i) : [powerUp.layer];
  const start ={ layer: 0, ...world.start };
  const fromStart = stepsInWorld(world, start);
  const route = fromStart[0][world.goal.r][world.goal.c];
  const there = fromStart[powerUp.layer][powerUp.r][powerUp.c];
  const stepsFromHere = () => stepsInWorld(world, powerUp);
  const tripNow = () => there + stepsFromHere()[0][world.goal.r][world.goal.c];
  const isSpecial = (layer, { r, c }) => portalAt(world, layer, r, c) ||
    (layer === 0 &&[world.start, world.goal].some((p) => p.r === r && p.c === c));
  // How far the ball gets while the power lasts, at about 2 cells per second, with time to spare.
  const reach = powerUpSeconds(size, there + stepsFromHere()[0][world.goal.r][world.goal.c] - route) * 2 * 0.6;

  // The way to a wall on the other layer has to work with every wall still standing.
  const wholeSteps = stepsFromHere();
  const tripWhole = tripNow(); // with every wall standing

  const picked = [];
  while (picked.length < options.crackWalls[size]) {
    const before = tripNow();
    const stepsNow = stepsFromHere();
    let best = null;
    for (const layer of wallLayers) for (const orient of ['h', 'v'])
    for (let line = 1; line < world.mazes[layer].size; line++) for (let cell = 0; cell < world.mazes[layer].size; cell++) {
      const m = world.mazes[layer];
      const wall = { layer, orient, line, cell };
      if (!hasWall(m, wall)) continue;
      const sides = cellsBeside(wall);
      if (sides.some((p) => isSpecial(layer, p))) continue;
      // Not a side of the power-up's own cell: breaking out right where you pick it up is no fun.
      if (layer === powerUp.layer && sides.some((p) => p.r === powerUp.r && p.c === powerUp.c)) continue;
      const steps = (layer === powerUp.layer ? stepsNow : wholeSteps)[layer];
      const away = Math.min(...sides.map((p) => steps[p.r][p.c]));
      if (away > reach) continue;
      const near = [...picked, ...used].some((w) => {
        if (w.layer !== layer) return false;
        const [a, b] = [wall, w].map((q) => (q.orient === 'h' ? [q.line, q.cell + 0.5] : [q.cell + 0.5, q.line]));
        return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 2;
      });
      if (near) continue;
      putWall(m, wall, false);
      const trip = tripNow();
      putWall(m, wall, true);
      if (before - trip < least || trip < route * share) continue; // too little or too much of a shortcut
      const score = Math.abs(trip / route - AIM_LEFT) + away * 0.01;
      if (best && score >= best.score) continue;
      if (picked.length) {
        // A real shortcut by itself too, not only together with the walls picked before it.
        for (const w of picked) putWall(world.mazes[w.layer], w, true);
        putWall(m, wall, false);
        const alone = tripNow();
        putWall(m, wall, true);
        for (const w of picked) putWall(world.mazes[w.layer], w, false);
        if (tripWhole - alone < least) continue;
      }
      if (layer !== powerUp.layer) {
        for (const w of picked) putWall(world.mazes[w.layer], w, true);
        const oneAway = portalsTo(world, powerUp, wall).length === 1;
        for (const w of picked) putWall(world.mazes[w.layer], w, false);
        if (!oneAway) continue;
      }
      best = { wall, score };
    }
    if (!best) break;
    picked.push(best.wall);
    putWall(world.mazes[best.wall.layer], best.wall, false); // the next one comes on top of this one
  }
  for (const wall of picked) putWall(world.mazes[wall.layer], wall, true);
  return picked;
}
