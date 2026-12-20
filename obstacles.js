// =============================================================================
// obstacles.js — decides WHERE pins, bumps and pitfalls go in a maze.
//
// Everything here works in grid terms (cells and grid lines). game.js turns
// the results into pixels, physics and drawing.
//
//   Pins:  short stubs sticking out of a side wall into a hallway. They are
//          placed on straight stretches of hallway, at the line between two
//          cells, so the ball has to steer around them.
//   Bumps: ridges across the full width of a hallway. Only on long straight
//          stretches, with room on both sides for a run-up.
//   Pits:  (pitfalls) shallow round dips beside one side wall of a hallway, in
//          the middle of a cell. Two-layer mazes get fewer, since they have holes too.
//
// Grid lines: vertical line k runs down the left edge of column k, and
// horizontal line k runs along the top edge of row k (as in maze.js).
// =============================================================================

// `amount` is one of CONFIG.obstacleAmount: { pins, bumps, pitsPerBump, combos }. Pins and
// bumps are compared with what this very maze would have on Normal (1), so it
// works for any maze size. They're targets: there may be fewer if no more fit
// without being unfair, and there's always at least one of each that fits.
//
// With `combos`, obstacles are placed to work together instead of at random: pins
// close to each other and to bumps, and pins across from pits and holes, so that
// dodging the pin steers the ball toward them. All the fairness rules still apply.
//
// `amount.min` is the fewest pins, bumps and pits a layer should get, if they fit. It
// matters in small layers, whose hallways are too short for the usual rules.
//
// `pitShare` scales the number of pits (1 = all of them, 0.5 = half, 0 = none).
function placeObstacles(maze, options, amount, pitShare) {
  const pits = [];
  const min = amount.min || { pins: 0, bumps: 0, pits: 0 };

  // No obstacles in the cells of the start, the goal and the holes (layers.js lists
  // them in maze.avoid). The one exception: with combos, a pin across from a hole.
  const isSpecial = (r, c) => maze.avoid.has(r + ',' + c);

  const runs = findStraightRuns(maze);

  // With few obstacles, they go on the route to the goal where possible.
  // Otherwise the player might never meet one.
  const preferRoute = amount.bumps < 1;
  const routeSet = new Set(maze.route.map((p) => p.r + ',' + p.c));
  const onRoute = (r, c) => routeSet.has(r + ',' + c);
  const target = (normal, scale) => Math.max(Math.min(normal, 1), Math.round(normal * scale));

  // Without combos (Easy and Normal), different kinds of obstacles keep their distance, so
  // they don't clump together. Measured between their middles, in cells.
  const spacing = amount.combos ? 0 : options.obstacleSpacing;
  const pitOff = options.pitOffset / options.cellSize;
  const pitPoint = (s) => ({ x: s.c + 0.5 + s.dx * pitOff, y: s.r + 0.5 + s.dy * pitOff });
  const bumpPoint = (run, k) => (run.kind === 'row' ? { x: k, y: run.fixed + 0.5 } : { x: run.fixed + 0.5, y: k });
  const apart = (p, others) => others.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= spacing);

  // --- The goal pit: a last trap just before the finish ----------------------
  // Placed before everything else, so it always fits. Bumps and pins then keep
  // out of its way.
  const noBumps = new Set(); // grid lines
  const noPins = new Set();  // pins, as 'gx,gy,dir'
  const pinsFacingPit = new Set();

  // Pits also stay out of the cells next to a hole or pad, so a ball rocking its
  // way out doesn't drop straight through, and one that just arrived isn't caught.
  const nextToHole = (r, c) => maze.holes.some((h) =>
    (h.r === r && Math.abs(h.c - c) === 1 && canMove(maze, r, c, h.c > c ? 'right' : 'left')) ||
    (h.c === c && Math.abs(h.r - r) === 1 && canMove(maze, r, c, h.r > r ? 'down' : 'up')));

  const goalSpots = pitShare > 0
    ? maze.lastCells.filter(({ r, c }) => !nextToHole(r, c)).flatMap(({ r, c }) => pitSpotsInCell(maze, r, c))
    : [];
  if (goalSpots.length) addEarlyPit(goalSpots);

  // Pits never go in touching cells, so there's room to recover between two of them.
  function farFromPits(s) {
    return pits.every((p) => Math.max(Math.abs(p.r - s.r), Math.abs(p.c - s.c)) > 1);
  }

  // Adds a pit at one of these spots, and makes the bumps and pins keep clear of it.
  function addEarlyPit(spots) {
    const spot = spots[Math.floor(Math.random() * spots.length)];
    pits.push(spot);
    linesAround(spot.r, spot.c).forEach((key) => noBumps.add(key));
    spot.pinsAt.forEach((key) => noPins.add(key));
    spot.pinsFacing.forEach((key) => pinsFacingPit.add(key));
  }

  // --- Bumps ---------------------------------------------------------------
  // Placed before pins, so they get the middle of long stretches.
  const placedBumps = []; // { run, k, key, onRoute }

  // Adds a bump at a random spot in a run, if one fits. A spot needs at least
  // `options.bumpRunUp` cells on each side, and that far to the next bump too.
  function addBump(run) {
    const spots = spotsInRun(run).filter((s) =>
      s.k - run.first >= options.bumpRunUp &&
      run.last - s.k + 1 >= options.bumpRunUp &&
      !s.specialCells.length && !noBumps.has(s.key) && apart(bumpPoint(run, s.k), pits.map(pitPoint)) &&
      placedBumps.every((b) => b.run !== run || Math.abs(b.k - s.k) >= options.bumpRunUp));
    if (!spots.length) return false;
    const { k, key, onRoute } = spots[Math.floor(Math.random() * spots.length)];
    placedBumps.push({ run, k, key, onRoute });
    return true;
  }

  // The Normal amount: at most one in each long hallway.
  for (const run of shuffle(runs)) {
    if (run.last - run.first + 1 < options.bumpMinRunLength) continue;
    if (Math.random() >= options.bumpChance) continue;
    addBump(run);
  }
  if (placedBumps.length < min.bumps) addShortBump();
  const normalBumpLines = new Set(placedBumps.map((b) => b.key));

  // For layers without long hallways: a bump near the end of a shorter one, on the
  // route to the goal. It has its full run-up on the side the player comes from.
  function addShortBump() {
    const spots = [];
    for (const run of runs) {
      for (const s of spotsInRun(run)) {
        if (s.specialCells.length || noBumps.has(s.key) || !apart(bumpPoint(run, s.k), pits.map(pitPoint))) continue;
        // Which way does the route cross this line? 1 = right/down, -1 = left/up, 0 = not at all.
        const at = (p) => (run.kind === 'row' ? p.c : p.r);
        const inRun = (p) => (run.kind === 'row' ? p.r : p.c) === run.fixed;
        const way = maze.route.reduce((found, p, i) => {
          const next = maze.route[i + 1];
          if (!next || !inRun(p) || !inRun(next)) return found;
          if (at(p) === s.k - 1 && at(next) === s.k) return 1;
          if (at(p) === s.k && at(next) === s.k - 1) return -1;
          return found;
        }, 0);
        const runUp = way === 1 ? s.k - run.first : way === -1 ? run.last - s.k + 1 : 0;
        if (runUp >= options.bumpRunUp) spots.push({ run, k: s.k, key: s.key, onRoute: true });
      }
    }
    if (spots.length) placedBumps.push(spots[Math.floor(Math.random() * spots.length)]);
  }

  const bumpTarget = target(placedBumps.length, amount.bumps);
  // Fewer: drop some. They're in random order, apart from the route coming first.
  if (preferRoute) placedBumps.sort((a, b) => b.onRoute - a.onRoute);
  placedBumps.splice(bumpTarget);
  // More (if CONFIG asks for it): second bumps in the longest hallways, as long as each keeps its run-up.
  fillUp(() => placedBumps.length < bumpTarget, addBump);

  const bumpLines = new Set(placedBumps.map((b) => b.key));
  const bumpPoints = placedBumps.map((b) => bumpPoint(b.run, b.k));
  const bumps = placedBumps.map((b) => ({ orient: b.run.kind === 'row' ? 'v' : 'h', line: b.k, cell: b.run.fixed }));

  const possiblePins = new Set(runs.flatMap((run) => spotsInRun(run))
    .filter((s) => !s.specialCells.length && !bumpLines.has(s.key))
    .flatMap((s) => s.sides.map((side) => side.gx + ',' + side.gy + ',' + side.dir)));

  // Reserve spots for the fewest pits this layer should have, since pins could take up
  // all the room. On the route if possible.
  while (pitShare > 0 && pits.length < min.pits) {
    const spots = runs.flatMap((run) => pitSpotsInRun(run, new Set()))
      .filter((s) => farFromPits(s) && apart(pitPoint(s), bumpPoints));
    if (!spots.length) break;
    const routeSpots = spots.filter((s) => onRoute(s.r, s.c));
    const choices = routeSpots.length ? routeSpots : spots;
    // With combos, pick from the spots that could have the most pins across from them.
    const pinRoom = (s) => (amount.combos ? s.pinsFacing.filter((key) => possiblePins.has(key)).length : 0);
    const most = Math.max(...choices.map(pinRoom));
    addEarlyPit(choices.filter((s) => pinRoom(s) === most));
  }

  // --- Pins ----------------------------------------------------------------
  // Pins in one hallway must strictly alternate sides (top, bottom, top...), so
  // the ball weaves between them.
  const pinsInRun = new Map(); // run -> its pins, in order along the hallway
  const pinCount = () => [...pinsInRun.values()].reduce((n, list) => n + list.length, 0);

  // Pins straight across from a hole or pad. The ball still fits between them.
  const pinsFacingHole = new Map(); // pin -> the hole's cell
  for (const hole of amount.combos ? maze.holes : []) {
    const spot = pitSpotsInCell(maze, hole.r, hole.c).find((s) => s.dx === hole.dx && s.dy === hole.dy);
    if (spot) spot.pinsFacing.forEach((key) => pinsFacingHole.set(key, hole.r + ',' + hole.c));
  }
  const pinKey = (p) => p.gx + ',' + p.gy + ',' + p.dir;
  const pinAllowed = (spot, p) => !noPins.has(pinKey(p)) &&
    spot.specialCells.every((cell) => pinsFacingHole.get(pinKey(p)) === cell) &&
    apart({ x: p.gx, y: p.gy }, bumpPoints.concat(pits.map(pitPoint)));

  // Gives a run exactly `count` pins, replacing any it has. False if they don't fit.
  function setPins(run, count, blockedLines) {
    const spots = spotsInRun(run).map((s) => ({
      ...s, sides: s.sides.filter((p) => pinAllowed(s, p)),
    })).filter((s) => !blockedLines.has(s.key) && s.sides.length > 0);
    const placed = count <= spots.length && tryAlternatingPins(spots, count, blockedLines);
    if (!placed) return false;
    pinsInRun.set(run, placed.map(({ spot, pick }) => ({ gx: pick.gx, gy: pick.gy, dir: pick.dir, onRoute: spot.onRoute })));
    return true;
  }

  // The Normal amount, by hallway length. If they can't alternate, settle for
  // one pin fewer.
  function placeNormalPins(blockedLines) {
    pinsInRun.clear();
    for (const run of runs) {
      const length = run.last - run.first + 1;
      let count = options.pinsPerRun[Math.min(length, options.pinsPerRun.length - 1)];
      while (count > 0 && !setPins(run, count, blockedLines)) count--;
    }
  }

  placeNormalPins(normalBumpLines);
  const pinTarget = Math.max(min.pins, target(pinCount(), amount.pins));
  // Fewer: take pins off either end of random hallways, so the rest still
  // alternate. Pins off the route go first.
  while (pinCount() > pinTarget) {
    const ends = shuffle([...pinsInRun.values()].filter((list) => list.length)
      .flatMap((list) => [{ list, at: 0 }, { list, at: list.length - 1 }]));
    const { list, at } = ends.find((e) => !e.list[e.at].onRoute) || ends[0];
    list.splice(at, 1);
  }
  // More: start over around the extra bumps, then give hallways one more each.
  if (pinCount() < pinTarget || amount.bumps > 1) {
    placeNormalPins(bumpLines);
    fillUp(() => pinCount() < pinTarget, (run) => setPins(run, (pinsInRun.get(run) || []).length + 1, bumpLines));
  }
  const pins = [...pinsInRun.values()].flat();

  // --- Pits ----------------------------------------------------------------
  // Their number follows the bumps, counting the goal pit.
  if (pitShare > 0) {
    const pinSpots = new Set(pins.map(pinKey));
    const maxPits = Math.round(bumps.length * amount.pitsPerBump * pitShare);

    const pinPoints = pins.map((p) => ({ x: p.gx, y: p.gy }));
    function addPit(run, routeOnly) {
      const spots = pitSpotsInRun(run, pinSpots).filter((s) => (!routeOnly || onRoute(s.r, s.c)) && farFromPits(s) &&
        apart(pitPoint(s), bumpPoints.concat(pinPoints)));
      if (!spots.length) return false;
      pits.push(spots[Math.floor(Math.random() * spots.length)]);
      return true;
    }

    // Combos: the spots across from the most pins first, and the route before the rest.
    if (amount.combos) {
      const score = (s) => s.pinsFacing.filter((key) => pinSpots.has(key)).length + (onRoute(s.r, s.c) ? 0.5 : 0);
      const best = shuffle(runs.flatMap((run) => pitSpotsInRun(run, pinSpots))).sort((a, b) => score(b) - score(a));
      for (const s of best) {
        if (pits.length < maxPits && farFromPits(s)) pits.push(s);
      }
    }
    if (preferRoute) fillUp(() => pits.length < maxPits, (run) => addPit(run, true));
    for (const run of shuffle(runs)) {
      const length = run.last - run.first + 1;
      let wanted = options.pitsPerRun[Math.min(length, options.pitsPerRun.length - 1)];
      while (wanted > 0 && pits.length < maxPits && addPit(run)) wanted--;
    }
    // Still short? Use any hallway with room.
    fillUp(() => pits.length < maxPits, addPit);
  }

  // Goes around the hallways in random order, adding one thing to each, until
  // there are enough or nothing more fits.
  function fillUp(needMore, addTo) {
    let added = true;
    while (added && needMore()) {
      added = false;
      for (const run of shuffle(runs)) {
        if (needMore() && addTo(run)) added = true;
      }
    }
  }

  // Every cell side in a run where a pit could go. The pit sits against a wall
  // that runs ALONG the hallway, never against the end of a dead end: the ball
  // gets out by rocking along the hallway, so that way has to be open.
  function pitSpotsInRun(run, pinSpots) {
    const spots = [];
    for (let k = run.first; k <= run.last; k++) {
      const r = run.kind === 'row' ? run.fixed : k;
      const c = run.kind === 'row' ? k : run.fixed;
      if (isSpecial(r, c) || nextToHole(r, c)) continue;
      // Not right next to a bump: there'd be no run-up to get over it.
      if (linesAround(r, c).some((key) => bumpLines.has(key))) continue;
      // Not between pins on the same wall: they'd block the way out of the pit.
      spots.push(...pitSpotsInCell(maze, r, c).filter((s) =>
        (s.dy !== 0) === (run.kind === 'row') && !s.pinsAt.some((key) => pinSpots.has(key))));
    }
    return spots;
  }

  // Picks `count` random spots (never two on the same spot, since facing pins
  // could block the hallway) whose pins can alternate sides along the hallway.
  // Returns null if it can't find such a set. With combos it keeps looking, and
  // returns the set with the most pins close to another obstacle.
  function tryAlternatingPins(spots, count, bumpKeys) {
    const comboScore = (placed) => placed.reduce((n, { spot, pick }, i) => n +
      (i > 0 && spot.k - placed[i - 1].spot.k === 1 ? 1 : 0) +
      (spot.nextKeys.some((key) => bumpKeys.has(key)) ? 1 : 0) +
      (pinsFacingPit.has(pinKey(pick)) ? 2 : 0) +
      (pinsFacingHole.has(pinKey(pick)) ? 1 : 0), 0);
    let best = null;
    let bestScore = -1;
    for (let attempt = 0; attempt < 40; attempt++) {
      const chosen = shuffle(spots).slice(0, count).sort((a, b) => a.k - b.k);
      const firstSide = Math.random() < 0.5 ? 0 : 1;
      for (const startSide of [firstSide, 1 - firstSide]) {
        const placed = [];
        let ok = true;
        chosen.forEach((spot, i) => {
          const wantSide = (startSide + i) % 2;
          const pick = spot.sides.find((s) => s.side === wantSide);
          if (pick) placed.push({ spot, pick });
          else ok = false;
        });
        if (!ok) continue;
        if (!amount.combos) return placed;
        const score = comboScore(placed);
        if (score > bestScore) { best = placed; bestScore = score; }
      }
    }
    return best;
  }

  return { pins, bumps, pits };

  // Does the ball ever need to get from cell a past the line to cell b? Not if one side of it has
  // none of the start, the goal and the holes (maze.avoid), and there's no other way round.
  function needPass(a, b) {
    const seen = new Set([a.join()]);
    const queue = [a];
    for (const [r, c] of queue) {
      for (const [dir, dr, dc] of [['up', -1, 0], ['down', 1, 0], ['left', 0, -1], ['right', 0, 1]]) {
        const next = [r + dr, c + dc];
        if (seen.has(next.join()) || !canMove(maze, r, c, dir)) continue;
        if (r === a[0] && c === a[1] && next.join() === b.join()) continue; // not across the line itself
        seen.add(next.join());
        queue.push(next);
      }
    }
    if (seen.has(b.join())) return true; // there's another way round
    const here = [...maze.avoid].filter((cell) => seen.has(cell)).length;
    return here > 0 && here < maze.avoid.size;
  }

  // Every spot between two neighbouring cells of a run, with which side walls
  // are solid there (a pin needs a solid wall on both cells to attach to).
  function spotsInRun(run) {
    const { kind, fixed } = run;
    const lineKey = (k) => (kind === 'row' ? 'v:' : 'h:') + k + ':' + fixed;
    const spots = [];
    for (let k = run.first + 1; k <= run.last; k++) {
      const cellA = kind === 'row' ? [fixed, k - 1] : [k - 1, fixed];
      const cellB = kind === 'row' ? [fixed, k] : [k, fixed];

      const sides = [];
      if (kind === 'row') {
        if (maze.h[fixed][k - 1] && maze.h[fixed][k]) sides.push({ side: 0, gx: k, gy: fixed, dir: 'down' });
        if (maze.h[fixed + 1][k - 1] && maze.h[fixed + 1][k]) sides.push({ side: 1, gx: k, gy: fixed + 1, dir: 'up' });
      } else {
        if (maze.v[k - 1][fixed] && maze.v[k][fixed]) sides.push({ side: 0, gx: fixed, gy: k, dir: 'right' });
        if (maze.v[k - 1][fixed + 1] && maze.v[k][fixed + 1]) sides.push({ side: 1, gx: fixed + 1, gy: k, dir: 'left' });
      }
      // No pins where they'd do nothing: partway down a dead end that leads to nothing.
      const useful = needPass(cellA, cellB);
      spots.push({
        k,
        sides: useful ? sides : [],
        key: lineKey(k),
        nextKeys: [lineKey(k - 1), lineKey(k + 1)], // the lines one cell before and after
        specialCells: [cellA, cellB].filter((cell) => isSpecial(...cell)).map((cell) => cell.join()),
        onRoute: onRoute(...cellA) && onRoute(...cellB),
      });
    }
    return spots;
  }
}

// The sides of a cell where a pit could go: there has to be a wall, and the
// hallway has to be open along that wall. `pinsAt` lists the pins that would sit
// at the two corners of that wall, as 'gx,gy,dir', and `pinsFacing` the ones at the
// corners of the wall across from it.
function pitSpotsInCell(maze, r, c) {
  const acrossOpen = canMove(maze, r, c, 'left') || canMove(maze, r, c, 'right');
  const upDownOpen = canMove(maze, r, c, 'up') || canMove(maze, r, c, 'down');
  const pin = (gx, gy, dir) => gx + ',' + gy + ',' + dir;
  const top = [pin(c, r, 'down'), pin(c + 1, r, 'down')];
  const bottom = [pin(c, r + 1, 'up'), pin(c + 1, r + 1, 'up')];
  const left = [pin(c, r, 'right'), pin(c, r + 1, 'right')];
  const right = [pin(c + 1, r, 'left'), pin(c + 1, r + 1, 'left')];
  const spots = [];
  if (acrossOpen && maze.h[r][c]) spots.push({ r, c, dx: 0, dy: -1, pinsAt: top, pinsFacing: bottom });
  if (acrossOpen && maze.h[r + 1][c]) spots.push({ r, c, dx: 0, dy: 1, pinsAt: bottom, pinsFacing: top });
  if (upDownOpen && maze.v[r][c]) spots.push({ r, c, dx: -1, dy: 0, pinsAt: left, pinsFacing: right });
  if (upDownOpen && maze.v[r][c + 1]) spots.push({ r, c, dx: 1, dy: 0, pinsAt: right, pinsFacing: left });
  return spots;
}

// The four grid lines around a cell, named like the `key` of a pin or bump spot.
function linesAround(r, c) {
  return ['v:' + c + ':' + r, 'v:' + (c + 1) + ':' + r, 'h:' + r + ':' + c, 'h:' + (r + 1) + ':' + c];
}

// Every straight stretch of hallway: a run of 2 or more cells connected in a
// straight line.
//   kind 'row': left-right, in row `fixed`, from column `first` to `last`.
//   kind 'col': up-down, in column `fixed`, from row `first` to `last`.
function findStraightRuns(maze) {
  const runs = [];
  for (let r = 0; r < maze.size; r++) {
    let c = 0;
    while (c < maze.size) {
      let end = c;
      while (canMove(maze, r, end, 'right')) end++;
      if (end > c) runs.push({ kind: 'row', fixed: r, first: c, last: end });
      c = end + 1;
    }
  }
  for (let c = 0; c < maze.size; c++) {
    let r = 0;
    while (r < maze.size) {
      let end = r;
      while (canMove(maze, end, c, 'down')) end++;
      if (end > r) runs.push({ kind: 'col', fixed: c, first: r, last: end });
      r = end + 1;
    }
  }
  return runs;
}

// =============================================================================
// Triangle and circle mazes. Their hallways aren't rows and columns, so triangle.js and
// circle.js describe them (see `hallways` there), and the function below places the same
// three obstacles by the same rules as above. Everything is measured in hallway widths
// (cellSize = 1), from the middle of the board (circle) or its tip (triangle).
//
// A hallway (`run`) from those files is a stretch of cells the ball can roll straight along
// (around the ring, in a circle):
//   cells:      its cells, in order
//   start, end: where it starts and ends, measured along it
//   at:         how far along each cell's middle is
//   sides:      for each cell, its two side walls (0 and 1). Each is { x, y, nx, ny }: the
//               middle of the hallway there and the way to that wall, or null if it's open
//   gaps:       between each two cells: where a bump could go. { at, ends, bumpOk }. ends[0] and
//               ends[1] are where it meets side 0 and side 1: { x, y, nx, ny }, with the way into
//               the hallway. bumpOk: false if a wall it would end at is open
//   pinSpots:   where a pin could stick out of a side wall: { side, at, x, y, nx, ny, cells, ok }.
//               `ok` if the wall is solid on both sides of it
// `info` lists the special cells: see shapeRouteInfo.
// =============================================================================
function placeShapeObstacles(halls, info, options, amount, pitShare) {
  const min = amount.min || { pins: 0, bumps: 0, pits: 0 };
  const pitOffset = options.pitOffset / options.cellSize;
  const runUp = options.bumpRunUp;
  const runs = halls.runs;
  const routeAt = new Map(info.route.map((id, i) => [id, i]));
  const onRoute = (id) => routeAt.has(id);
  const special = (id) => info.special.has(id);
  const nearPortal = (id) => info.nearPortal.has(id);
  const preferRoute = amount.bumps < 1; // few obstacles: on the route, so the player meets them
  const target = (normal, scale) => Math.max(Math.min(normal, 1), Math.round(normal * scale));
  const fromTable = (table, run) => table[Math.min(Math.round(run.end - run.start), table.length - 1)];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const keyOf = (p) => p.x.toFixed(3) + ',' + p.y.toFixed(3);
  // Without combos (Easy and Normal), different kinds of obstacles keep their distance.
  const spacing = amount.combos ? 0 : options.obstacleSpacing;
  const apart = (p, others) => others.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= spacing);
  const gapMiddle = (g) => ({ x: (g.ends[0].x + g.ends[1].x) / 2, y: (g.ends[0].y + g.ends[1].y) / 2 });

  // Is a pin on the same wall as a pit, right next to it? Then the ball couldn't rock its way
  // out along that wall. And is it across from the pit (a combo)?
  function besidePit(pin, pit) {
    const dx = pin.x - pit.x;
    const dy = pin.y - pit.y;
    const toward = dx * pit.nx + dy * pit.ny;
    return toward > 0 && Math.hypot(dx - toward * pit.nx, dy - toward * pit.ny) < 0.9;
  }
  function facingPit(pin, pit) {
    const dx = pin.x - pit.x;
    const dy = pin.y - pit.y;
    const toward = dx * pit.nx + dy * pit.ny;
    return toward < 0 && Math.hypot(dx - toward * pit.nx, dy - toward * pit.ny) < 1;
  }

  // --- The goal pit: a last trap just before the finish -----------------------
  const pitSpots = runs.flatMap((run) => run.cells.flatMap((id, i) => run.sides[i].filter(Boolean).map((s) => ({
    id, run, x: s.x + s.nx * pitOffset, y: s.y + s.ny * pitOffset, nx: s.nx, ny: s.ny,
  }))));
  const pits = [];
  const pitCells = new Set();
  const addPit = (s) => { pits.push(s); pitCells.add(s.id); };
  const farFromPits = (s) => pits.every((p) => Math.hypot(p.x - s.x, p.y - s.y) >= 1.5);
  if (pitShare > 0) {
    const last = new Set(info.lastCells);
    const goalSpots = pitSpots.filter((s) => last.has(s.id) && !special(s.id) && !nearPortal(s.id));
    if (goalSpots.length) addPit(pick(goalSpots));
  }

  // --- Bumps: across long hallways, with a run-up on both sides ----------------
  const bumps = []; // { run, j } for the gap between cells j and j + 1
  function addBump(run, oneSided = false) {
    const spots = run.gaps.map((g, j) => j).filter((j) => {
      const a = run.cells[j];
      const b = run.cells[j + 1];
      const g = run.gaps[j];
      if (g.bumpOk === false || !apart(gapMiddle(g), pits)) return false;
      if ([a, b].some((id) => special(id) || nearPortal(id) || pitCells.has(id))) return false;
      if (bumps.some((x) => x.run === run && Math.abs(run.gaps[x.j].at - g.at) < runUp)) return false;
      const before = g.at - run.start;
      const after = run.end - g.at;
      if (!oneSided) return before >= runUp && after >= runUp;
      // For layers without long hallways: on the route, with its run-up on the side the player comes from.
      if (!onRoute(a) || !onRoute(b)) return false;
      return (routeAt.get(a) < routeAt.get(b) ? before : after) >= runUp;
    });
    if (!spots.length) return false;
    const j = pick(spots);
    bumps.push({ run, j, onRoute: onRoute(run.cells[j]) && onRoute(run.cells[j + 1]) });
    return true;
  }
  for (const run of shuffle(runs)) {
    if (run.end - run.start >= options.bumpMinRunLength && Math.random() < options.bumpChance) addBump(run);
  }
  for (const run of shuffle(runs)) if (bumps.length < min.bumps) addBump(run, true);
  // In a tiny layer, the goal pit can leave no room for the fewest bumps. Then the bump goes
  // first, and the pits below make up for it wherever there's room.
  if (bumps.length < min.bumps && pits.length) {
    pitCells.delete(pits.pop().id);
    for (const run of shuffle(runs)) if (bumps.length < min.bumps) addBump(run) || addBump(run, true);
  }
  const bumpTarget = target(bumps.length, amount.bumps);
  if (preferRoute) bumps.sort((a, b) => b.onRoute - a.onRoute);
  bumps.splice(bumpTarget);
  fillUp(() => bumps.length < bumpTarget, (run) => addBump(run));
  const bumpCells = new Set(bumps.flatMap((b) => [b.run.cells[b.j], b.run.cells[b.j + 1]]));
  const bumpMiddles = bumps.map((b) => gapMiddle(b.run.gaps[b.j]));

  // --- Pins: on alternating sides along a hallway, so the ball weaves between them ---
  // Not where a bump meets the wall: that's half a hallway from the bump's middle.
  const atBump = (p) => bumpMiddles.some((m) => Math.hypot(m.x - p.x, m.y - p.y) < 0.7);
  const pinAllowed = (p) => p.ok && !p.cells.some(special) && !atBump(p) &&
    !pits.some((pit) => besidePit(p, pit)) && apart(p, bumpMiddles.concat(pits));
  const pinsInRun = new Map(); // run -> its pins, in order along it
  const pinCount = () => [...pinsInRun.values()].reduce((n, list) => n + list.length, 0);

  // Pins in a row have to alternate sides, and be far enough apart for the ball to get between.
  const fits = (list) => list.every((p, i) => i === 0 || (p.side !== list[i - 1].side && p.at - list[i - 1].at >= 0.9));
  // With combos: pins close to each other, to bumps, and across from pits.
  const comboScore = (list) => list.reduce((n, p, i) => n +
    (i > 0 && p.at - list[i - 1].at < 1.6 ? 1 : 0) +
    (bumpMiddles.some((m) => Math.hypot(m.x - p.x, m.y - p.y) < 1.3) ? 1 : 0) +
    (pits.some((pit) => facingPit(p, pit)) ? 2 : 0), 0);

  // Gives a run exactly `count` pins, replacing any it has. False if they don't fit. A spot
  // where the hallway on the other side of the wall has a pin is taken: two pins back to back
  // would look like a wall crossing through.
  function setPins(run, count) {
    const taken = new Set([...pinsInRun].filter(([other]) => other !== run).flatMap(([, list]) => list.map(keyOf)));
    const spots = run.pinSpots.filter((p) => pinAllowed(p) && !taken.has(keyOf(p)));
    if (count > spots.length) return false;
    let best = null;
    let bestScore = -1;
    for (let attempt = 0; attempt < 40; attempt++) {
      let chosen = [];
      for (const s of shuffle(spots)) {
        if (chosen.length === count) break;
        const tried = [...chosen, s].sort((a, b) => a.at - b.at);
        if (fits(tried)) chosen = tried;
      }
      if (chosen.length < count) continue;
      if (!amount.combos) { best = chosen; break; }
      const score = comboScore(chosen);
      if (score > bestScore) { best = chosen; bestScore = score; }
    }
    if (!best) return false;
    pinsInRun.set(run, best);
    return true;
  }

  for (const run of runs) {
    let count = fromTable(options.pinsPerRun, run);
    while (count > 0 && !setPins(run, count)) count--;
  }
  const pinTarget = Math.max(min.pins, target(pinCount(), amount.pins));
  // Fewer: take pins off either end of random hallways, so the rest still alternate. Pins
  // off the route go first.
  while (pinCount() > pinTarget) {
    const ends = shuffle([...pinsInRun.values()].filter((list) => list.length)
      .flatMap((list) => [{ list, at: 0 }, { list, at: list.length - 1 }]));
    const offRoute = (e) => !e.list[e.at].cells.every(onRoute);
    const { list, at } = ends.find(offRoute) || ends[0];
    list.splice(at, 1);
  }
  // More: one more in each hallway, going around until there are enough.
  fillUp(() => pinCount() < pinTarget, (run) => setPins(run, (pinsInRun.get(run) || []).length + 1));
  const pins = [...pinsInRun.values()].flat();

  // --- Pits: their number follows the bumps, counting the goal pit ---------------
  if (pitShare > 0) {
    const wanted = Math.max(min.pits, Math.round(bumps.length * amount.pitsPerBump * pitShare));
    const usable = (s) => !special(s.id) && !nearPortal(s.id) && !bumpCells.has(s.id) &&
      !pins.some((p) => besidePit(p, s)) && farFromPits(s) && apart(s, bumpMiddles.concat(pins));
    let order = shuffle(pitSpots);
    if (amount.combos) {
      const score = (s) => pins.filter((p) => facingPit(p, s)).length + (onRoute(s.id) ? 0.5 : 0);
      order.sort((a, b) => score(b) - score(a));
    } else if (preferRoute) {
      order.sort((a, b) => onRoute(b.id) - onRoute(a.id));
    }
    // First as many as each hallway normally gets, then anywhere there's room.
    const perRun = new Map();
    for (const s of order) {
      if (pits.length >= wanted || !usable(s)) continue;
      const n = perRun.get(s.run) || 0;
      if (n >= fromTable(options.pitsPerRun, s.run)) continue;
      perRun.set(s.run, n + 1);
      addPit(s);
    }
    for (const s of order) if (pits.length < wanted && usable(s)) addPit(s);
  }

  // Goes around the hallways in random order, adding one thing to each, until there are
  // enough or nothing more fits.
  function fillUp(needMore, addTo) {
    let added = true;
    while (added && needMore()) {
      added = false;
      for (const run of shuffle(runs)) {
        if (needMore() && addTo(run)) added = true;
      }
    }
  }

  return {
    pins: pins.map(({ x, y, nx, ny }) => ({ x, y, nx, ny })),
    bumps: bumps.map((b) => ({ ends: b.run.gaps[b.j].ends })),
    pits: pits.map(({ x, y }) => ({ x, y })),
  };
}

// The cells that matter to the obstacles on one layer of a triangle or circle maze:
//   route:      the true route's cells on this layer, in order
//   lastCells:  the last 2 before the goal (for the goal pit)
//   special:    the start, the goal, the portals and the power-ups: no obstacles there
//   nearPortal: the cells next to a portal: no pits or bumps there, so a ball that just
//               arrived isn't caught right away
function shapeRouteInfo(world, index) {
  const m = world.mazes[index];
  const routeBetween = (from, to) => {
    const before = new Map([[from, null]]);
    const queue = [from];
    for (let i = 0; i < queue.length && !before.has(to); i++) {
      for (const next of m.links[queue[i]]) {
        if (!before.has(next)) { before.set(next, queue[i]); queue.push(next); }
      }
    }
    const route = [];
    for (let cell = to; cell !== null && cell !== undefined; cell = before.get(cell)) route.unshift(cell);
    return route;
  };
  const portals = world.portals || [];
  const right = portals.find((p) => p.a1 === 'start' && p.a2 === 'route');
  const exit = portals.find((p) => p.a1 === 'goal');
  let route;
  let lastCells = [];
  let special;
  if (index === 0) {
    const toGoal = exit ? routeBetween(exit.cell1, world.goal) : routeBetween(world.start, world.goal);
    route = exit ? routeBetween(world.start, right.cell1).concat(toGoal) : toGoal;
    lastCells = toGoal.slice(1, -1).slice(-2);
    special = [world.start, world.goal, ...portals.map((p) => p.cell1)];
  } else {
    route = routeBetween(right.cell2, exit.cell2);
    special = portals.map((p) => p.cell2);
  }
  const portalCells = index === 0 ? portals.map((p) => p.cell1) : portals.map((p) => p.cell2);
  special.push(...(world.powerUps || []).filter((p) => p.layer === index).map((p) => p.id));
  return {
    route,
    lastCells,
    special: new Set(special),
    nearPortal: new Set(portalCells.flatMap((c) => m.links[c])),
  };
}

// Returns a shuffled copy of an array.
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
