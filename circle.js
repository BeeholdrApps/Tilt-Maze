// =============================================================================
// circle.js — the round maze: its grid, and random mazes with one or two layers. Everything is
// inside CIRCLE, so none of its names clash with the other shapes' files. game.js uses
// what's listed at the end.
//
// A maze's size is how many cells it is across, through the middle. Distances from the middle
// are in cells (a cell is one hallway wide). Ring 0 is in the middle, and the others are around
// it, each one hallway wide:
//   - Odd sizes: ring 0 is one small round cell, the goal, reaching out to 0.5. Ring i goes
//     from i - 0.5 to i + 0.5, so size 9 has rings 0 to 4.
//   - Even sizes: there's no middle cell, just a point. Ring 0 is a pie of 4 wedges reaching
//     out to 1, and one of them is the goal. Ring i goes from i to i + 1, so size 8 has
//     rings 0 to 3.
//
// Each ring is cut into cells by spokes. Outer rings are longer, so they're cut into more
// cells: twice as many as the ring inside them, whenever that keeps the cells at least
// MIN_CELL_LENGTH long. Every spoke of an inner ring then lines up with one of the next
// ring. Cell 0 of the outer ring is right at the top, and the ball starts there.
//
// Walls come in two kinds, both in cells and radians (angles go clockwise on screen, 0 = to the
// right, -PI/2 = straight up):
//   { type: 'arc', r, a1, a2 }      part of a circle around the middle, from angle a1 to a2
//   { type: 'spoke', angle, r1, r2 } a straight piece pointing away from the middle
// =============================================================================
'use strict';

const CIRCLE = (() => {
  const MIN_CELL_LENGTH = 1.1; // in cells (hallway widths), measured along the middle of the ring

  const PIE_WEDGES = 4; // even sizes: the middle is cut into this many wedges

  // How far from the middle a ring starts, ends, and has its middle.
  const innerRadius = (grid, ring) => (ring === 0 ? 0 : ring - 0.5 + grid.shift);
  const outerRadius = (grid, ring) => ring + 0.5 + grid.shift;
  function middleRadius(grid, ring) {
    if (ring > 0) return ring + grid.shift;
    return grid.even ? 0.6 : 0; // a wedge's middle, roughly
  }

  // A grid for a size (cells across): its number of rings besides ring 0 (`size`), how many
  // cells each ring has, the first cell id of each ring, and the angle where cell 0 of every
  // ring starts. That's half an outer cell before the top, so the outer cell 0 is centered on top.
  function gridFor(across) {
    const even = across % 2 === 0;
    const size = even ? across / 2 - 1 : (across - 1) / 2;
    const grid = { across, even, size, shift: even ? 0.5 : 0 };
    const counts = [even ? PIE_WEDGES : 1];
    let n = even ? PIE_WEDGES : 2;
    for (let i = 1; i <= size; i++) {
      if (2 * Math.PI * middleRadius(grid, i) / (2 * n) >= MIN_CELL_LENGTH) n *= 2;
      counts.push(n);
    }
    const first = [0];
    for (let i = 1; i <= size; i++) first.push(first[i - 1] + counts[i - 1]);
    return Object.assign(grid, {
      counts, first, total: first[size] + counts[size], start: -Math.PI / 2 - Math.PI / counts[size],
    });
  }

  const cellId = (grid, ring, k) => grid.first[ring] + k;

  function cellAt(grid, id) {
    let ring = grid.size;
    while (grid.first[ring] > id) ring--;
    return { ring, k: id - grid.first[ring] };
  }

  // Where a cell starts and ends, as angles.
  function anglesOf(grid, ring, k) {
    const step = 2 * Math.PI / grid.counts[ring];
    return [grid.start + k * step, grid.start + (k + 1) * step];
  }

  // The neighbours of a cell, each with how you get there ('cw' and 'ccw' around the ring,
  // 'in' and 'out') and the wall in between.
  function neighboursOf(grid, ring, k) {
    const list = [];
    const n = grid.counts[ring];
    const [a1, a2] = anglesOf(grid, ring, k);
    if (n > 1) { // around the ring (in an even size's middle too: the wedges)
      const r1 = innerRadius(grid, ring);
      const r2 = outerRadius(grid, ring);
      list.push({ id: cellId(grid, ring, (k + 1) % n), move: 'cw', wall: { type: 'spoke', ring, angle: a2, r1, r2 } });
      list.push({ id: cellId(grid, ring, (k + n - 1) % n), move: 'ccw', wall: { type: 'spoke', ring, angle: a1, r1, r2 } });
    }
    if (ring > 0) {
      // Inwards: the one cell inside this one. Its wall is this cell's inner side.
      const inner = Math.floor(k * grid.counts[ring - 1] / n);
      list.push({ id: cellId(grid, ring - 1, inner), move: 'in', wall: { type: 'arc', r: innerRadius(grid, ring), a1, a2 } });
    }
    if (ring < grid.size) {
      // Outwards: one or more cells. Each wall is the outer cell's inner side.
      const per = grid.counts[ring + 1] / n;
      for (let j = 0; j < per; j++) {
        const ok = k * per + j;
        const [b1, b2] = anglesOf(grid, ring + 1, ok);
        list.push({ id: cellId(grid, ring + 1, ok), move: 'out', wall: { type: 'arc', r: outerRadius(grid, ring), a1: b1, a2: b2 } });
      }
    }
    return list;
  }

  // Builds a maze the way the toy's mazes look:
  //   1. Every ring starts as a hallway all the way around.
  //   2. A few spokes cut each ring into curved hallways, each at least MIN_HALLWAY cells long.
  //   3. Gaps in the circles join hallways of neighbouring rings. Two hallways get at most one
  //      gap, and none if they're already joined some other way, so there's exactly one route
  //      between any two cells. The goal only gets one gap.
  const MIN_HALLWAY = 2;
  const SPOKE_EVERY = 4; // cells per spoke, roughly (smaller = more spokes)
  const AVOID_LINING_UP = 0.7; // how often a spoke in line with one in the ring inside is passed over
  const AVOID_GAPS_IN_LINE = 0.9; // how often a gap avoids being in line with one in the next ring, if it can

  // `goal` is the goal cell: the middle in odd sizes, one of the wedges in even ones.
  function carveRings(grid, goal) {
    const open = new Set(); // 'a-b' for each pair of neighbouring cells without a wall in between
    const links = Array.from({ length: grid.total }, () => []);
    const join = (a, b) => {
      open.add(Math.min(a, b) + '-' + Math.max(a, b));
      links[a].push(b);
      links[b].push(a);
    };

    // 1 and 2: the hallways of each ring. hallwayOf[cell] numbers them. In odd sizes the
    // middle cell is hallway 0 on its own.
    const hallwayOf = new Array(grid.total).fill(0);
    let hallways = grid.even ? 0 : 1;
    let innerSpokes = new Set(); // the spokes of the ring inside, by cell
    for (let ring = grid.even ? 0 : 1; ring <= grid.size; ring++) {
      const n = grid.counts[ring];
      let spokes;
      if (ring === 0) {
        // The pie in the middle of an even size: the goal wedge is walled off from the others,
        // which make one hallway around it.
        const k = cellAt(grid, goal).k;
        spokes = [k, (k + 1) % n].sort((a, b) => a - b);
      } else {
        // About one spoke for every SPOKE_EVERY cells: 4 cells get 1 or 2, 8 get 2 or 3, 16 get 4 to 6.
        const fewest = Math.max(1, Math.floor(n / SPOKE_EVERY));
        const most = Math.max(fewest + 1, Math.floor(n * 3 / (2 * SPOKE_EVERY)));
        let count = fewest + Math.floor(Math.random() * (most - fewest + 1));
        // Spoke s stands between cell s - 1 and cell s.
        // A spoke in line with one in the ring inside is usually passed over (see lineUps).
        const per = n / grid.counts[ring - 1];
        const inLine = (k) => grid.counts[ring - 1] > 1 && k % per === 0 && innerSpokes.has(k / per);
        for (let attempt = 1; ; attempt++) {
          const picked = new Set();
          while (picked.size < count) {
            const k = Math.floor(Math.random() * n);
            if (inLine(k) && Math.random() < AVOID_LINING_UP) continue;
            picked.add(k);
          }
          spokes = [...picked].sort((a, b) => a - b);
          const lengths = spokes.map((s, i) => ((spokes[(i + 1) % count] - s + n - 1) % n) + 1);
          if (lengths.every((len) => len >= MIN_HALLWAY)) break;
          if (attempt % 100 === 0 && count > 1) count--; // too many to fit: one fewer
        }
      }
      const isSpoke = new Set(spokes);
      innerSpokes = isSpoke;
      // Go around from the first spoke, so each hallway is in one piece.
      for (let i = 0; i < n; i++) {
        const k = (spokes[0] + i) % n;
        if (isSpoke.has(k)) hallways++;
        hallwayOf[cellId(grid, ring, k)] = hallways - 1;
        if (!isSpoke.has((k + 1) % n)) join(cellId(grid, ring, k), cellId(grid, ring, (k + 1) % n));
      }
    }

    // 3: where each two hallways of neighbouring rings could get a gap.
    const places = new Map(); // 'A-B' -> [[outer cell, inner cell], ...]
    for (let id = grid.counts[0]; id < grid.total; id++) { // every cell outside ring 0
      const { ring, k } = cellAt(grid, id);
      const inner = neighboursOf(grid, ring, k).find((n) => n.move === 'in').id;
      const key = hallwayOf[inner] + '-' + hallwayOf[id];
      if (!places.has(key)) places.set(key, []);
      places.get(key).push([id, inner]);
    }
    const pairs = [...places.entries()];
    for (let i = pairs.length - 1; i > 0; i--) { // shuffle
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    // Joined hallways share a group (each points to another in its group, or to itself).
    const group = Array.from({ length: hallways }, (_, i) => i);
    const groupOf = (h) => (group[h] === h ? h : (group[h] = groupOf(group[h])));
    // A gap usually isn't put in line with one on the other side of the same cell: the ball
    // would roll straight through that ring, with no wall to stop it at the hallway (see lineUps).
    const gapInward = new Array(grid.total).fill(false);
    const gapOutward = new Array(grid.total).fill(false);
    const inLine = ([outer, inner]) => gapOutward[outer] || gapInward[inner];
    const goalHallway = hallwayOf[goal];
    let goalHasGap = false;
    for (const [key, list] of pairs) {
      const [a, b] = key.split('-').map(Number);
      if (groupOf(a) === groupOf(b)) continue;
      if (a === goalHallway && goalHasGap) continue;
      if (a === goalHallway) goalHasGap = true;
      group[groupOf(a)] = groupOf(b);
      const apart = list.filter((place) => !inLine(place));
      const from = apart.length > 0 && Math.random() < AVOID_GAPS_IN_LINE ? apart : list;
      const [outer, inner] = from[Math.floor(Math.random() * from.length)];
      join(outer, inner);
      gapInward[outer] = true;
      gapOutward[inner] = true;
    }
    // Since the goal only gets one gap, part of a small maze can be cut off: when the spokes of
    // the inner rings line up, its two halves only meet at the goal. Then it's no use.
    const joinedUp = group.every((_, h) => groupOf(h) === groupOf(0));
    return { open, links, joinedUp };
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

  // The cells on the way from one cell to another.
  function routeBetween(maze, from, to) {
    const steps = stepsFrom(maze, to);
    const route = [from];
    let cell = from;
    while (cell !== to) {
      cell = maze.links[cell].find((next) => steps[next] === steps[cell] - 1);
      route.push(cell);
    }
    return route;
  }

  // How many cells there are down each wrong turn off the route.
  function wrongTurns(maze, route) {
    const onRoute = new Set(route);
    const count = (cell, from) => 1 + maze.links[cell]
      .filter((next) => next !== from)
      .reduce((sum, next) => sum + count(next, cell), 0);
    return route.flatMap((cell) => maze.links[cell].filter((next) => !onRoute.has(next)).map((next) => count(next, cell)));
  }

  // The route has to take you around the maze, not almost straight in to the middle: it goes
  // through all four quarters of the circle.
  function goesAround(grid, route) {
    const quarters = new Set();
    for (const id of route) {
      const { ring, k } = cellAt(grid, id);
      if (grid.counts[ring] === 1) continue; // the round middle is in all four
      const [a1, a2] = anglesOf(grid, ring, k);
      const middle = ((a1 + a2) / 2 + 4 * Math.PI) % (2 * Math.PI);
      quarters.add(Math.floor(middle / (Math.PI / 2)));
    }
    return quarters.size === 4;
  }

  // Spokes in neighbouring rings that line up. A few are fine, but many make the maze plain:
  // the eye finds the ways too easily. Returns how many line up (`lined`), and how many of those
  // carry straight on through a ring wall (`crosses`): a "+" in the walls, which looks the
  // messiest. Where the ring wall has a gap beside them, they're one straight wall along a
  // straight way across, which looks fine.
  function lineUps(grid, maze) {
    const joined = (a, b) => maze.open.has(Math.min(a, b) + '-' + Math.max(a, b));
    const spokeAt = (ring, k) => { // between cell k - 1 and cell k
      const n = grid.counts[ring];
      return !joined(cellId(grid, ring, (k + n - 1) % n), cellId(grid, ring, k));
    };
    const innerWall = (ring, k) => { // the wall on the inner side of a cell
      const id = cellId(grid, ring, k);
      return !joined(id, neighboursOf(grid, ring, k).find((n) => n.move === 'in').id);
    };
    let lined = 0;
    let crosses = 0;
    for (let ring = 1; ring <= grid.size; ring++) {
      if (grid.counts[ring - 1] === 1) continue; // the round middle has no spokes
      const n = grid.counts[ring];
      const per = n / grid.counts[ring - 1]; // outer cells for each inner one
      for (let k = 0; k < n; k += per) {
        if (!spokeAt(ring, k) || !spokeAt(ring - 1, k / per)) continue;
        lined++;
        if (innerWall(ring, k) && innerWall(ring, (k + n - 1) % n)) crosses++;
      }
    }
    // Gaps in line: a cell with a gap on its inner side and one on its outer side. The ball
    // rolls straight through that ring, past the hallway, which makes it hard to stop where you
    // want. It also shows the way in at a glance.
    let gapsInLine = 0;
    for (let id = 0; id < grid.total; id++) {
      const { ring, k } = cellAt(grid, id);
      const ways = neighboursOf(grid, ring, k).filter((n) => joined(id, n.id));
      if (ways.some((n) => n.move === 'in') && ways.some((n) => n.move === 'out')) gapsInLine++;
    }
    return { lined, crosses, gapsInLine };
  }

  // How much these lower a maze's score (see generateCircleMaze): each pair of lined-up spokes,
  // extra for each cross, and each cell with gaps in line.
  const LINED_UP_COST = 0.15;
  const CROSS_COST = 0.25;
  const GAP_IN_LINE_COST = 0.25;

  // The walls, joined into long pieces where they meet end to end: arcs along the same circle,
  // spokes along the same line. The outer edge is a whole circle.
  function wallsOf(grid, maze) {
    const finest = grid.counts[grid.size]; // angles in steps of the outer ring
    const stepOf = (angle) => Math.round((angle - grid.start) / (2 * Math.PI) * finest);
    const arcs = new Map();   // circle -> the steps it has a wall on
    const spokes = new Map(); // angle step -> the rings it has a wall in
    for (let id = 0; id < grid.total; id++) {
      const { ring, k } = cellAt(grid, id);
      for (const n of neighboursOf(grid, ring, k)) {
        if (n.id < id || maze.open.has(id + '-' + n.id)) continue; // each wall only once
        const w = n.wall;
        if (w.type === 'arc') {
          if (!arcs.has(w.r)) arcs.set(w.r, new Set());
          for (let s = stepOf(w.a1); s < stepOf(w.a2); s++) arcs.get(w.r).add(s);
        } else {
          const s = (stepOf(w.angle) + finest) % finest;
          if (!spokes.has(s)) spokes.set(s, new Set());
          spokes.get(s).add(w.ring);
        }
      }
    }
    const angleOf = (step) => grid.start + step * 2 * Math.PI / finest;

    const walls = [{ type: 'arc', r: outerRadius(grid, grid.size), a1: grid.start, a2: grid.start + 2 * Math.PI }];
    for (const [r, steps] of arcs) {
      if (steps.size === finest) { walls.push({ type: 'arc', r, a1: grid.start, a2: grid.start + 2 * Math.PI }); continue; }
      // Start right after a gap, so a wall across the top isn't cut in two.
      let s = 0;
      while (steps.has(s)) s++;
      let from = null;
      for (let i = 1; i <= finest; i++) {
        const step = s + i;
        const has = steps.has(step % finest);
        if (has && from === null) from = step;
        if (!has && from !== null) {
          walls.push({ type: 'arc', r, a1: angleOf(from), a2: angleOf(step) });
          from = null;
        }
      }
    }
    for (const [s, rings] of spokes) {
      const sorted = [...rings].sort((a, b) => a - b);
      let from = sorted[0];
      for (let i = 0; i < sorted.length; i++) {
        if (i === sorted.length - 1 || sorted[i + 1] !== sorted[i] + 1) {
          walls.push({ type: 'spoke', angle: angleOf(s), r1: innerRadius(grid, from), r2: outerRadius(grid, sorted[i]) });
          from = sorted[i + 1];
        }
      }
    }
    return walls;
  }

  // Makes a number of mazes and keeps the best one: a long route from the top around to the
  // middle, with wrong turns that go somewhere, and few but long walls, so it has real hallways
  // and doesn't look cluttered, but with few spokes that line up (see lineUps).
  // The goal: the middle cell, or in even sizes one of the wedges around the middle point.
  const pickGoal = (grid) => (grid.even ? Math.floor(Math.random() * grid.counts[0]) : 0);

  function generateCircleMaze(across, tries = 15) {
    const grid = gridFor(across);
    const start = cellId(grid, grid.size, 0);
    const goal = pickGoal(grid);
    const aim = 0.45 + Math.random() * 0.2; // share of the maze that's on the route
    let best = null;
    let tried = 0;
    for (let attempt = 0; tried < tries && attempt < tries * 50; attempt++) {
      const maze = carveRings(grid, goal);
      if (!maze.joinedUp) continue; // some of it can't be reached
      if (maze.links[goal].length > 1) continue; // the goal only has one way in
      const route = routeBetween(maze, start, goal);
      if (!goesAround(grid, route) && attempt < tries * 40) continue; // near the end, take what there is
      tried++;
      const walls = wallsOf(grid, maze);
      const turns = wrongTurns(maze, route);
      const real = turns.filter((n) => n >= 4).length;
      const stubs = turns.filter((n) => n < 3).length;
      const { lined, crosses, gapsInLine } = lineUps(grid, maze);
      const score = Math.min(4, real) * 0.35 - stubs * 0.1 - Math.abs(route.length / grid.total - aim) * 4 -
        walls.length / grid.total * 3 - lined * LINED_UP_COST - crosses * CROSS_COST - gapsInLine * GAP_IN_LINE_COST;
      if (!best || score > best.score) best = { size: across, grid, ...maze, walls, start, goal, route, score };
    }
    return best;
  }

  // ===========================================================================
  // Two layers. They work like the other shapes' two layers (layers.js explains the idea).
  //
  // Layer 2 is one ring smaller (2 cells less across) and sits centered under layer 1, so only
  // layer 1's outer ring has nothing under it. Both layers have the same rings, so a layer 2
  // cell has the same number as the layer 1 cell right above it.
  //
  // Each layer is cut into areas that can't reach each other on that layer. Portals join them:
  // a hole on layer 1 with a ramp right under it on layer 2. The goal stays in the middle of
  // layer 1, in an area you can only get to by coming up a ramp.
  // ===========================================================================

  // The same plans as the other shapes:
  //   start --hole--> trap    A dead end: the only way out is back up.
  //   start --hole--> loop    A section with two holes into it, so you can drop in one
  //   start --hole--> loop    and come back up the other.
  //   start --hole--> route   The one right hole.
  //   goal  <--ramp-- route   Its section leads up to the goal area.
  // Layer 2 sections are listed smallest first.
  const LAYER_PLANS = {
    single: { layer1Areas: ['start', 'goal'], layer2Areas: ['route'], portals: [['start', 'route'], ['goal', 'route']] },
    trapOnly: {
      layer1Areas: ['start', 'goal'], layer2Areas: ['trap', 'route'],
      portals: [['start', 'trap'], ['start', 'route'], ['goal', 'route']],
    },
    // As with the triangle, the route section is the bigger one, so the trip across layer 2
    // is long enough.
    loopOnly: {
      layer1Areas: ['start', 'goal'], layer2Areas: ['loop', 'route'],
      portals: [['start', 'loop'], ['start', 'loop'], ['start', 'route'], ['goal', 'route']],
    },
  };

  // For each size of layer 1 (cells across): which plans it uses (tried in this order), the
  // smallest allowed layer 1 area and layer 2 section in cells, the fewest steps for the parts
  // of the true route on layer 1 and on layer 2, and how many layouts are built before the best
  // one is kept. Sizes not listed only come with one layer.
  // 5 over 3 can't be built: layer 2 would have just 5 cells.
  const LAYOUTS = {
    6: { plans: ['single'], minAreaCells: 4, minSectionCells: 12, minLeg: [4, 3], candidates: 100 },
    7: { plans: ['trapOnly', 'single'], minAreaCells: 5, minSectionCells: 4, minLeg: [5, 4], candidates: 100 },
    8: { plans: ['trapOnly', 'single'], minAreaCells: 6, minSectionCells: 5, minLeg: [6, 4], candidates: 100 },
    9: { plans: ['trapOnly', 'single'], minAreaCells: 8, minSectionCells: 5, minLeg: [6, 5], candidates: 100 },
    10: { plans: ['loopOnly', 'trapOnly'], minAreaCells: 9, minSectionCells: 6, minLeg: [7, 6], candidates: 100 },
    11: { plans: ['loopOnly', 'trapOnly'], minAreaCells: 10, minSectionCells: 7, minLeg: [8, 7], candidates: 80 },
  };
  const LAYER_GAP = 2; // layer 2 is this many cells less across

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

  // The cells that no way between the `keep` cells goes through: the wrong turns.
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

  // Do two different cells touch, even just at a corner?
  function touching(grid, a, b) {
    const A = cellAt(grid, a);
    const B = cellAt(grid, b);
    if (Math.abs(A.ring - B.ring) > 1) return false;
    if (A.ring === 0 && B.ring === 0) return true; // wedges all meet at the middle point
    if (grid.counts[0] === 1 && (A.ring === 0 || B.ring === 0)) return true; // the round middle touches all of ring 1
    const [a1, a2] = anglesOf(grid, A.ring, A.k);
    const [b1, b2] = anglesOf(grid, B.ring, B.k);
    const full = 2 * Math.PI;
    const near = (x, y) => Math.abs(((x - y) % full + full + Math.PI) % full - Math.PI) < 1e-6;
    const inside = (x, lo, hi) => ((x - lo) % full + full) % full <= hi - lo + 1e-6;
    return inside(b1, a1, a2) || inside(a1, b1, b2) || near(a2, b1) || near(b2, a1);
  }

  // Builds many layouts and keeps the best one (see scoreLayout).
  function generateCircleLayers(across) {
    const layout = LAYOUTS[across];
    for (const name of layout.plans) {
      let best = null;
      let found = 0;
      for (let attempt = 0; attempt < 5000 && found < layout.candidates; attempt++) {
        const world = tryLayers(across, layout, LAYER_PLANS[name]);
        if (!world) continue;
        found++;
        world.plan = name;
        world.score = scoreLayout(world);
        if (!best || world.score.total > best.score.total) best = world;
      }
      if (best) {
        best.found = found;
        for (const m of best.mazes) m.walls = wallsOf(m.grid, m);
        return best;
      }
    }
    throw new Error('Could not build a two-layer circle maze of size ' + across + '.');
  }

  // A maze for one layer, made the usual way (see carveRings), with everything joined up.
  // `goal` is the cell that gets just one gap (see carveRings). On layer 2 that's simply a dead end.
  function carveLayer(grid, goal) {
    for (;;) {
      const maze = carveRings(grid, goal);
      if (maze.joinedUp) return maze;
    }
  }

  function tryLayers(across, layout, plan) {
    const size2 = across - LAYER_GAP;
    const grid1 = gridFor(across);
    const grid2 = gridFor(size2);
    const start = cellId(grid1, grid1.size, 0);
    const goal = pickGoal(grid1);

    // --- Layer 1: cut into areas, one with the start and one with the goal ---------
    const m1 = { size: across, grid: grid1, ...carveLayer(grid1, goal) };
    if (m1.links[goal].length > 1) return null; // the goal has one way in
    const areas1 = splitMaze(m1, plan.layer1Areas.length - 1, (a) =>
      a.id[start] !== a.id[goal] &&
      a.sizes[a.id[start]] >= 0.3 * grid1.total &&
      a.sizes.every((n) => n >= layout.minAreaCells));
    if (!areas1) return null;
    const area1 = { start: areas1.id[start], goal: areas1.id[goal] };

    // --- Layer 2: cut into sections, smallest first ----------------------------------
    const m2 = { size: size2, grid: grid2, ...carveLayer(grid2, pickGoal(grid2)) };
    const areas2 = splitMaze(m2, plan.layer2Areas.length - 1, (a) =>
      Math.min(...a.sizes) >= layout.minSectionCells &&
      Math.max(...a.sizes) >= 0.35 * grid2.total);
    if (!areas2) return null;
    const bySize = areas2.sizes.map((n, i) => ({ n, i })).sort((a, b) => a.n - b.n);
    const area2 = {};
    plan.layer2Areas.forEach((name, i) => { area2[name] = bySize[i].i; });

    // --- Portals ------------------------------------------------------------------------
    // A portal is a layer 1 cell with layer 2 under it. The hole sits against one of the cell's
    // sides (a ring wall or a spoke), so the ball can roll past it. That side has to be a wall
    // on both layers, since the ramp is in the very same spot. Portals never touch each other,
    // and portals in the same area are at least 4 steps apart. Nothing goes right by the start
    // or the goal.
    const portals = [];
    const fromStart = stepsFrom(m1, start);
    const fromGoal = stepsFrom(m1, goal);

    // The sides of a cell that are a wall on both layers, each named by the layer 1 cell on
    // the other side. Layer 2's outer ring has its edge where layer 1 has its outer ring.
    function wallSides(c) {
      const { ring, k } = cellAt(grid1, c);
      return neighboursOf(grid1, ring, k)
        .filter((n) => !m1.links[c].includes(n.id) && (n.id >= grid2.total || !m2.links[c].includes(n.id)))
        .map((n) => n.id);
    }

    function canUse(c, a1, a2) {
      if (areas1.id[c] !== area1[a1] || areas2.id[c] !== area2[a2]) return false;
      if (fromStart[c] < 3 || fromGoal[c] < 4) return false;
      if (!wallSides(c).length) return false;
      for (const p of portals) {
        if (p.cell1 === c || touching(grid1, p.cell1, c)) return false;
        if (p.a1 === a1 && p.steps1[c] < 4) return false;
        if (p.a2 === a2 && p.steps2[c] < 4) return false;
      }
      return true;
    }

    for (const [a1, a2] of plan.portals) {
      const spots = [];
      for (let c = 0; c < grid2.total; c++) if (canUse(c, a1, a2)) spots.push(c);
      if (!spots.length) return null;
      // Branch ends (on either layer) are 3 times as likely, so going down a branch has a
      // purpose. The holes on the true route prefer spots far from the other end of their part
      // of it, so the trip across layer 2 isn't very short.
      const rightHole = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
      const far = (c) => {
        if (a2 !== 'route') return 1;
        if (a1 === 'start') return fromStart[c] ** 2;
        return (rightHole.steps2[c] * fromGoal[c]) ** 2;
      };
      const weights = spots.map((c) => far(c) * (1 + (m1.links[c].length === 1 ? 2 : 0) + (m2.links[c].length === 1 ? 2 : 0)));
      const c = spots[weightedPick(weights)];
      const sides = wallSides(c);
      portals.push({
        cell1: c, cell2: c, a1, a2,
        side: sides[Math.floor(Math.random() * sides.length)], // the cell the hole's wall is shared with
        steps1: stepsFrom(m1, c),
        steps2: stepsFrom(m2, c),
      });
    }

    // Each part of the true route has a decent length: to the right hole, across layer 2, and
    // from the last ramp to the goal.
    const right = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
    const exit = portals.find((p) => p.a1 === 'goal');
    const [minLeg1, minLeg2] = layout.minLeg;
    if (fromStart[right.cell1] < minLeg1 || right.steps2[exit.cell2] < minLeg2 || exit.steps1[goal] < minLeg1) return null;

    return { size: across, size2, mazes: [m1, m2], start, goal, portals, area1, area2, areas1, areas2 };
  }

  // Scores a finished layout, as in the other shapes. Higher is better:
  //   * more of both layers is useful: on a way between two of the start, the goal and the portals,
  //   * more of each layer gets crossed on the quickest ways between those. Layer 2 counts double,
  //     so ramps close together don't leave most of it empty,
  //   * the true route is long (start -> right hole, across layer 2, up to the goal),
  //   * the right hole isn't simply the one nearest the start,
  //   * few spokes or gaps line up (see lineUps).
  const LINED_UP_LAYOUT_COST = 4;

  function scoreLayout(world) {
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

    const lineUpCount = world.mazes.reduce((sum, m) => {
      const l = lineUps(m.grid, m);
      return sum + l.lined + l.crosses + l.gapsInLine;
    }, 0);

    return {
      usefulShare, crossed1, crossed2, routeLength, parts, rightIsNearest, lineUpCount,
      total: usefulShare * 100 + crossed1 * 50 + crossed2 * 100 + routeLength - (rightIsNearest ? 15 : 0) -
        lineUpCount * LINED_UP_LAYOUT_COST,
    };
  }

  // The hallways of one layer, for the obstacles (see placeShapeObstacles in obstacles.js, which
  // explains what's listed). In hallway widths from the middle, with x to the right and y down.
  // A hallway is a curved stretch of one ring between two spokes. Side 0 is its inner wall and
  // side 1 its outer wall. Ring 0 (the goal, or the pie around it) gets nothing.
  function hallways(maze) {
    const { grid } = maze;
    const linked = (a, b) => maze.links[a].includes(b);
    const pointAt = (r, angle) => ({ x: r * Math.cos(angle), y: r * Math.sin(angle) });
    const runs = [];
    for (let ring = 1; ring <= grid.size; ring++) {
      const n = grid.counts[ring];
      const id = (k) => cellId(grid, ring, ((k % n) + n) % n);
      // Start right after a spoke, so no hallway is cut in two.
      let k0 = 0;
      while (k0 < n && linked(id(k0 - 1), id(k0))) k0++;
      if (k0 === n) k0 = 0;
      let current = [];
      for (let j = 0; j < n; j++) {
        const k = k0 + j;
        if (current.length && !linked(id(k - 1), id(k))) { runs.push(makeRun(ring, current)); current = []; }
        current.push(k);
      }
      runs.push(makeRun(ring, current));
    }

    function makeRun(ring, ks) {
      const n = grid.counts[ring];
      const step = 2 * Math.PI / n;
      const r1 = innerRadius(grid, ring);
      const r2 = outerRadius(grid, ring);
      const rm = middleRadius(grid, ring);
      const cells = ks.map((k) => cellId(grid, ring, k % n));
      const per = ring < grid.size ? grid.counts[ring + 1] / n : 0;
      const innerOf = (k) => cellId(grid, ring - 1, Math.floor((k % n) * grid.counts[ring - 1] / n));
      const outerOf = (k, j) => cellId(grid, ring + 1, (k % n) * per + j); // j: 0 .. per - 1
      const innerWall = (k) => !linked(cellId(grid, ring, k % n), innerOf(k));
      const outerWallAt = (k, j) => ring === grid.size || !linked(cellId(grid, ring, k % n), outerOf(k, j));
      const outerWall = (k) => ring === grid.size || Array.from({ length: per }, (_, j) => j).every((j) => outerWallAt(k, j));

      const at = ks.map((_, j) => rm * j * step);
      const sides = ks.map((k) => {
        const angle = grid.start + (k + 0.5) * step;
        const mid = pointAt(rm, angle);
        const out = { x: Math.cos(angle), y: Math.sin(angle) };
        return [
          innerWall(k) ? { ...mid, nx: -out.x, ny: -out.y } : null,
          outerWall(k) ? { ...mid, nx: out.x, ny: out.y } : null,
        ];
      });
      const pinSpots = [];
      const gaps = ks.slice(0, -1).map((k, j) => {
        const angle = grid.start + (k + 1) * step;
        const out = { x: Math.cos(angle), y: Math.sin(angle) };
        const ends = [
          { ...pointAt(r1, angle), nx: out.x, ny: out.y },
          { ...pointAt(r2, angle), nx: -out.x, ny: -out.y },
        ];
        const both = [cells[j], cells[j + 1]];
        // A pin needs the wall solid on both sides of it.
        pinSpots.push({ ...ends[0], side: 0, at: rm * (j + 0.5) * step, cells: both, ok: innerWall(k) && innerWall(k + 1) });
        pinSpots.push({ ...ends[1], side: 1, at: rm * (j + 0.5) * step, cells: both, ok: outerWallAt(k, per - 1) && outerWallAt(k + 1, 0) });
        return { at: rm * (j + 0.5) * step, ends };
      });
      const half = rm * step / 2;
      return { cells, at, start: -half, end: at[at.length - 1] + half, sides, gaps, pinSpots };
    }

    return { runs, area: Math.PI * (grid.across / 2) ** 2 };
  }

  // For the power-ups (powerups.js), in the same units as `hallways`: the middle of a cell,
  // the cells next to it (with or without a wall in between), and the wall between two cells,
  // as a line piece or an arc around the middle.
  function middleOf(maze, layer, id) {
    const { grid } = maze;
    const { ring, k } = cellAt(grid, id);
    const [a1, a2] = anglesOf(grid, ring, k);
    const r = middleRadius(grid, ring);
    return { x: r * Math.cos((a1 + a2) / 2), y: r * Math.sin((a1 + a2) / 2) };
  }
  function neighbourIds(maze, id) {
    const { ring, k } = cellAt(maze.grid, id);
    return neighboursOf(maze.grid, ring, k).map((n) => n.id);
  }
  function wallPiece(maze, layer, a, b) {
    const w = wallBetween(maze.grid, a, b);
    if (w.type === 'arc') return { arc: true, r: w.r, a1: w.a1, a2: w.a2 };
    return {
      x1: w.r1 * Math.cos(w.angle), y1: w.r1 * Math.sin(w.angle),
      x2: w.r2 * Math.cos(w.angle), y2: w.r2 * Math.sin(w.angle),
    };
  }

  // The wall between a cell and the one next to it, in cells and radians (see the top).
  function wallBetween(grid, a, b) {
    const { ring, k } = cellAt(grid, a);
    return neighboursOf(grid, ring, k).find((n) => n.id === b).wall;
  }

  return {
    gridFor, cellAt, anglesOf, middleRadius, outerRadius, lineUps, wallBetween, generateCircleMaze, generateCircleLayers, hallways,
    middleOf, neighbourIds, wallPiece, wallsOf: (maze) => wallsOf(maze.grid, maze),
    stepLength: 1.2, // how far one step from cell to cell goes, roughly, in hallway widths
    layouts: LAYOUTS, layerGap: LAYER_GAP,
  };
})();
