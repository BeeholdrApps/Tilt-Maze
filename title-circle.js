// =============================================================================
// title-circle.js — the round demo maze on the title screen, which title.js plays after the
// square one. The same kind of pretend person rolls through it: past pitfalls and sticky
// walls (see rings.js), and through a ring that keeps turning, so they look at how the maze
// is joined at each moment and wait for a doorway if need be. It's always the same run.
// It's only for show: it has nothing to do with the game's own state.
// =============================================================================
'use strict';

const TITLE_CIRCLE = (() => {
  // The maze, written as in level-data-shapes.js. `from` is the angle the turning ring
  // starts at, so it also sets when the doorways come round.
  const DEMO = {
    across: 7,
    walls: '83120314515421111110101110110',
    spin: { ring: 2, dir: -1 },
    from: 2.14,
    pits: [[-0.987, -0.66], [1.22, -2.945]],
    sticky: [{ r: -1.5, a1: -1.767, a2: -0.982 }, { r: -1.5, a1: 2.945, a2: 3.731 },
      { r: -0.5, a1: -0.196, a2: 1.374 }, { r: 3.5, a1: 4.123, a2: 4.516 }],
  };
  const SEED = 51017;      // picks the player's little wobbles
  const SLIPS = [1, 3];    // the doorways (counted along the run) they come to too fast

  // How the pretend player plays
  const CRUISE = 80;       // how fast they roll along a ring
  const TURN = 28;         // how fast they take a doorway
  const BRAKING = 160;     // how hard they slow down for one
  const SHAKY = 0.25;      // degrees their hand can be off by
  const DRIFT = 0.3;       // seconds on a sticky wall before they steer off it
  const GOAL_TIME = 2;     // seconds the ball stays on the finish
  const GIVE_UP = 40;      // seconds after which the run is cut short

  const BOUNCE = 0.55;     // as in title.js
  const cell = CONFIG.cellSize;
  const wall = CONFIG.wallThickness;
  const radius = CONFIG.ballRadius;
  const margin = 8;
  const colors = CONFIG.layerColors[0];
  const FULL = 2 * Math.PI;

  const wrap = (a) => ((a % FULL) + FULL + Math.PI) % FULL - Math.PI; // -PI .. PI
  const within = (v, most) => Math.max(-most, Math.min(most, v));

  let size, center, maze, grid, L, steps, pits, sticky, start;
  let ball, tilt, spin, hand, player, age, won;
  const counts = { pits: 0, stuck: 0 }; // what has happened, for tuning
  const noises = []; // the sounds of this moment, as [name, loudness], for title.js to play
  let seed = SEED;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const at = (r, angle) => ({ x: center.x + r * Math.cos(angle), y: center.y + r * Math.sin(angle) });
  const ringOf = (id) => CIRCLE.cellAt(grid, id).ring;
  const angleOf = (id) => {
    const { ring, k } = CIRCLE.cellAt(grid, id);
    const [a1, a2] = CIRCLE.anglesOf(grid, ring, k);
    return (a1 + a2) / 2;
  };
  const middleRadius = (ring) => CIRCLE.middleRadius(grid, ring) * cell;

  // --- The turning ring ----------------------------------------------------------

  // A cell of the turning ring (or of the ring outside it, `per` cells to one of its own),
  // moved round by `cells` of the turning ring.
  function moved(id, cells) {
    const ring = ringOf(id);
    const n = grid.counts[ring];
    const by = cells * (n / grid.counts[DEMO.spin.ring]);
    return grid.first[ring] + (((id - grid.first[ring] + by) % n) + n) % n;
  }

  // Are two neighbouring cells joined when the ring has turned by `rot` cells?
  function joined(a, b, rot) {
    const [x, y] = ringOf(a) <= ringOf(b) ? [a, b] : [b, a];
    const turning = DEMO.spin.ring;
    if (ringOf(x) === turning && ringOf(y) <= turning + 1) return maze.links[moved(x, -rot)].includes(moved(y, -rot));
    return maze.links[a].includes(b);
  }

  const around = (id, rot) => CIRCLE.neighbourIds(maze, id).filter((m) => joined(id, m, rot));

  // How many moves from the goal each cell is, counting every doorway the ring will ever bring
  // round. The turning ring's cells are counted by their place in the ring as built.
  const place = (id, rot) => (ringOf(id) === DEMO.spin.ring ? moved(id, -rot) : id);
  function movesToGoal() {
    const dist = new Array(grid.total).fill(Infinity);
    const goal = 0;
    dist[goal] = 0;
    const queue = [goal];
    for (let i = 0; i < queue.length; i++) {
      for (let rot = 0; rot < grid.counts[DEMO.spin.ring]; rot++) {
        const real = ringOf(queue[i]) === DEMO.spin.ring ? moved(queue[i], rot) : queue[i];
        for (const m of around(real, rot)) {
          const s = place(m, rot);
          if (dist[s] === Infinity) { dist[s] = dist[queue[i]] + 1; queue.push(s); }
        }
      }
    }
    return dist;
  }

  // --- Setting up ----------------------------------------------------------------

  function load() {
    size = DEMO.across * cell + margin * 2;
    center = { x: size / 2, y: size / 2 };
    maze = readShapeMaze(CIRCLE, DEMO.across, DEMO.walls);
    grid = maze.grid;
    const toPixels = (list) => list.map((w) => {
      if (w.type === 'arc') return { arc: true, cx: center.x, cy: center.y, r: w.r * cell, a1: w.a1, a2: w.a2 };
      const a = at(w.r1 * cell, w.angle);
      const b = at(w.r2 * cell, w.angle);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
    L = { maze, center, toPixels };
    buildSpin(L, DEMO.spin);
    pits = DEMO.pits.map(([x, y]) => ({ x: center.x + x * cell, y: center.y + y * cell }));
    sticky = buildSticky(DEMO.sticky, center);
    start = shapeStart(CIRCLE, maze);
    steps = movesToGoal();
  }

  function restart() {
    seed = SEED;
    setSpin(L, DEMO.from);
    ball = { ...at(middleRadius(grid.size), angleOf(start)), vx: 0, vy: 0 };
    tilt = { x: 0, y: 0 }; // as in the game: x leans up and down, y left and right
    spin = { x: 0, y: 0 };
    hand = { x: 0, y: 0 };
    player = { wait: 0.7, stopped: 0, doors: 0, door: '', through: false, caught: {} };
    for (const p of sticky) p.touching = false;
    age = 0;
    won = 0;
    counts.pits = counts.stuck = 0;
  }

  // --- The pretend player --------------------------------------------------------

  function cellUnder() {
    const dx = ball.x - center.x;
    const dy = ball.y - center.y;
    const ring = Math.max(0, Math.min(grid.size, Math.floor(Math.hypot(dx, dy) / cell + 0.5 - grid.shift)));
    const n = grid.counts[ring];
    const along = ((Math.atan2(dy, dx) - grid.start) % FULL + FULL) % FULL;
    return grid.first[ring] + Math.min(n - 1, Math.floor(along / FULL * n));
  }

  // The cells to roll through now: to the reachable one with the fewest moves to the goal.
  function wayFrom(here) {
    const rot = Math.round(L.spin.angle / (FULL / grid.counts[DEMO.spin.ring]));
    const from = new Map([[here, null]]);
    const reach = [here];
    for (const c of reach) {
      for (const m of around(c, rot)) {
        // Inside the turning ring they only roll the way it turns, never back against it.
        if (ringOf(c) === DEMO.spin.ring && ringOf(m) === DEMO.spin.ring) {
          const n = grid.counts[DEMO.spin.ring];
          const cw = (m - c + n) % n === 1;
          if (cw !== DEMO.spin.dir > 0) continue;
        }
        if (!from.has(m)) { from.set(m, c); reach.push(m); }
      }
    }
    // From outside the turning ring, they only go in once it leads right through: otherwise
    // they'd sit in there, getting shoved along by its walls.
    const outside = ringOf(here) !== DEMO.spin.ring;
    let best = here;
    for (const id of reach) {
      if (outside && ringOf(id) === DEMO.spin.ring) continue;
      if (steps[place(id, rot)] < steps[place(best, rot)]) best = id;
    }
    const way = [];
    for (let c = best; c !== null; c = from.get(c)) way.unshift(c);
    return { way, rot };
  }

  function decide() {
    player.wait = 0.04;
    const here = cellUnder();
    const ring = ringOf(here);
    const r = Math.hypot(ball.x - center.x, ball.y - center.y);
    const angle = Math.atan2(ball.y - center.y, ball.x - center.x);
    const { way, rot } = wayFrom(here);

    // Along this ring to the last cell before the way leaves it, then through the doorway.
    let i = 0;
    let along = 0; // radians still to go round, signed
    while (i + 1 < way.length && ringOf(way[i + 1]) === ring) {
      const n = grid.counts[ring];
      const cw = (way[i + 1] - grid.first[ring]) === (way[i] - grid.first[ring] + 1) % n;
      along += (cw ? 1 : -1) * FULL / n;
      i++;
    }
    const last = way[i];
    const next = way[i + 1];
    along += wrap(angleOf(here) - angle);
    let target = angleOf(last);
    if (next !== undefined) {
      // Where the doorway is now. In a circle wall that turns, it has moved with the ring.
      const outer = ringOf(next) > ring ? next : last;
      const turns = Math.min(ringOf(last), ringOf(next)) === DEMO.spin.ring;
      target = turns ? angleOf(moved(outer, -rot)) + L.spin.angle : angleOf(outer);
    }
    along += wrap(target - angleOf(last));

    const rm = middleRadius(ring);
    const far = Math.abs(along) * rm;
    const name = next === undefined ? '' : ringOf(next) + ':' + ring;
    if (name && name !== player.door) { player.door = name; player.doors++; player.through = false; }
    const late = SLIPS.includes(player.doors);
    const slowest = late ? CRUISE * 1.3 : TURN;
    const speed = Math.min(late ? slowest : CRUISE, Math.sqrt(slowest ** 2 + 2 * BRAKING * Math.max(0, far - 3)));
    const out = { x: Math.cos(angle), y: Math.sin(angle) };
    const round = { x: -out.y, y: out.x };
    let vr;
    let va;
    let waiting = false;
    if (next !== undefined && (far < 7 || (player.through && far < 14))) {
      // In line with the doorway: through it.
      player.through = true;
      vr = (ringOf(next) > ring ? 1 : -1) * (late ? 45 : 55);
      va = within(along * rm * 6, 50);
    } else if (ring === 0) {
      // In the round middle: straight to the finish.
      vr = (0 - r) * 3;
      va = 0;
    } else {
      player.through = false;
      // Past a pitfall on the side away from it.
      let lane = rm;
      for (const p of pits) {
        const pr = Math.hypot(p.x - center.x, p.y - center.y);
        const gap = wrap(Math.atan2(p.y - center.y, p.x - center.x) - angle);
        if (Math.abs(pr - rm) < cell / 2 && Math.abs(gap) * rm < 44 && (gap * along > 0 || Math.abs(gap) * rm < 18)) {
          lane = rm + (pr > rm ? -9 : 9);
        }
      }
      // Another slip: they let the ball drift onto a sticky wall as they pass it, once each.
      const pitNear = pits.some((p) => Math.abs(Math.hypot(p.x - center.x, p.y - center.y) - rm) < cell / 2 &&
        Math.abs(wrap(Math.atan2(p.y - center.y, p.x - center.x) - angle)) * rm < 70);
      if (!pitNear) {
        sticky.forEach((p, n) => {
          const inside = ((angle - p.a1) % FULL + FULL) % FULL <= p.a2 - p.a1;
          if (!inside || Math.abs(p.r - rm) > cell / 2 + 1) return;
          if (p.touching) player.caught[n] = (player.caught[n] || 0) + player.wait;
          if (!(player.caught[n] > DRIFT)) lane = p.r - p.face * 13;
        });
      }
      vr = within((lane - r) * 5, 70);
      va = next === undefined && far < 10 ? along * rm * 4 : Math.sign(along) * speed;
      waiting = next === undefined && far < 14;
    }
    const want = { x: out.x * vr + round.x * va, y: out.y * vr + round.y * va };

    const toDegrees = (a) => Math.asin(within(a / CONFIG.gravity, 1)) * 180 / Math.PI;
    hand = {
      x: toDegrees(-(want.y - ball.vy) * 4) + (random() * 2 - 1) * SHAKY,
      y: toDegrees((want.x - ball.vx) * 4) + (random() * 2 - 1) * SHAKY,
    };

    if (waiting) player.stopped = 0;
    if (player.stopped > 0.5) {
      // Stuck to a wall, or up against one: a good tilt back to the middle of the hallway.
      const back = Math.sign(rm - r) || 1;
      const way2 = { x: out.x * back + round.x * Math.sign(along), y: out.y * back + round.y * Math.sign(along) };
      hand = { x: -way2.y * CONFIG.maxTilt, y: way2.x * CONFIG.maxTilt };
      player.wait = 0.3;
      player.stopped = 0;
      counts.stuck++;
    }

    const len = Math.hypot(hand.x, hand.y);
    if (len > CONFIG.maxTilt) {
      hand.x *= CONFIG.maxTilt / len;
      hand.y *= CONFIG.maxTilt / len;
    }
  }

  // --- Physics -------------------------------------------------------------------

  function hitWall(w) {
    let cx, cy;
    if (w.arc) {
      const angle = Math.atan2(ball.y - w.cy, ball.x - w.cx);
      let a = angle;
      if (((angle - w.a1) % FULL + FULL) % FULL > w.a2 - w.a1) {
        const toEnd = (end) => Math.hypot(ball.x - w.cx - w.r * Math.cos(end), ball.y - w.cy - w.r * Math.sin(end));
        a = toEnd(w.a1) < toEnd(w.a2) ? w.a1 : w.a2;
      }
      cx = w.cx + w.r * Math.cos(a);
      cy = w.cy + w.r * Math.sin(a);
    } else {
      const wx = w.x2 - w.x1;
      const wy = w.y2 - w.y1;
      const t = Math.max(0, Math.min(1, ((ball.x - w.x1) * wx + (ball.y - w.y1) * wy) / (wx * wx + wy * wy)));
      cx = w.x1 + t * wx;
      cy = w.y1 + t * wy;
    }
    const reach = radius + wall / 2;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const far = Math.hypot(dx, dy);
    if (far >= reach || far === 0) return;
    const nx = dx / far;
    const ny = dy / far;
    ball.x = cx + nx * reach;
    ball.y = cy + ny * reach;
    const into = ball.vx * nx + ball.vy * ny;
    if (into >= 0) return;
    if (-into > CONFIG.restingSpeed * 2) noises.push(['wall', Math.min(1, -into / 300)]); // as in the game
    const spring = into < -CONFIG.restingSpeed ? BOUNCE : 0;
    ball.vx -= (1 + spring) * into * nx;
    ball.vy -= (1 + spring) * into * ny;
  }

  // A sticky wall, as in the game (see applySticky in rings.js).
  function stick(h) {
    for (const p of sticky) {
      const dx = ball.x - p.cx;
      const dy = ball.y - p.cy;
      const d = Math.hypot(dx, dy);
      const gap = p.face * (p.r - d) - wall / 2 - radius;
      const on = gap <= RINGS.reach && gap >= -4 && ((Math.atan2(dy, dx) - p.a1) % FULL + FULL) % FULL <= p.a2 - p.a1;
      const loud = squishOf(p, on, ball);
      if (loud) noises.push(['squish', loud]);
      if (!on) continue;
      const ux = p.face * dx / d;
      const uy = p.face * dy / d;
      let into = ball.vx * ux + ball.vy * uy;
      let side = ball.vy * ux - ball.vx * uy;
      const stopped = Math.hypot(ball.vx, ball.vy) < CONFIG.restingSpeed * 1.5;
      if (into > 0) into *= Math.max(0, 1 - 20 * h);
      into += (stopped ? RINGS.hold : RINGS.pull) * h;
      side *= Math.max(0, 1 - RINGS.drag * h);
      ball.vx = into * ux - side * uy;
      ball.vy = into * uy + side * ux;
    }
  }

  // One moment of play. True = the run is over.
  function play(dt) {
    age += dt;
    if (age > GIVE_UP) return true;
    setSpin(L, L.spin.angle + L.spin.dir * dt * FULL / RINGS.secondsPerTurn);

    if (won) {
      // The finish holds on to the ball, and the maze is let level.
      hand = { x: 0, y: 0 };
      ball.vx += (100 * (center.x - ball.x) - 16 * ball.vx) * dt;
      ball.vy += (100 * (center.y - ball.y) - 16 * ball.vy) * dt;
      won += dt;
      if (won > GOAL_TIME) return true;
    } else {
      player.wait -= dt;
      if (player.wait <= 0) decide();
      player.stopped = age > 1 && Math.hypot(ball.vx, ball.vy) < 22 ? player.stopped + dt : 0;
    }

    for (const axis of ['x', 'y']) {
      spin[axis] += (900 * (hand[axis] - tilt[axis]) - 58 * spin[axis]) * dt;
      tilt[axis] += spin[axis] * dt;
    }

    const h = dt / 8;
    for (let i = 0; i < 8; i++) {
      if (!won) {
        ball.vx += CONFIG.gravity * Math.sin(tilt.y * Math.PI / 180) * h;
        ball.vy -= CONFIG.gravity * Math.sin(tilt.x * Math.PI / 180) * h;
        stick(h);
        const friction = 1 - CONFIG.rollingFriction * h;
        ball.vx *= friction;
        ball.vy *= friction;
      }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      for (let pass = 0; pass < 2; pass++) {
        L.wholeWalls.forEach(hitWall);
        L.spin.walls.forEach(hitWall);
      }
      if (pits.some((p) => Math.hypot(ball.x - p.x, ball.y - p.y) < CONFIG.pitRadius)) counts.pits++;
    }
    if (!won && Math.hypot(ball.x - center.x, ball.y - center.y) < 12) {
      won = dt;
      noises.push(['win']);
    }
    return false;
  }

  // --- Drawing -------------------------------------------------------------------

  function circle(paint, x, y, r, fill) {
    paint.fillStyle = fill;
    paint.beginPath();
    paint.arc(x, y, r, 0, FULL);
    paint.fill();
  }

  function strokeWalls(paint, list, color, width) {
    paint.beginPath();
    for (const w of list) {
      if (w.arc) {
        paint.moveTo(w.cx + w.r * Math.cos(w.a1), w.cy + w.r * Math.sin(w.a1));
        paint.arc(w.cx, w.cy, w.r, w.a1, w.a2);
      } else {
        paint.moveTo(w.x1, w.y1);
        paint.lineTo(w.x2, w.y2);
      }
    }
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.stroke();
  }

  // Everything but the ball, with the turning ring at `angle`. The look is the game's.
  function draw(paint, angle) {
    const now = L.spin.angle;
    setSpin(L, angle);
    const edge = CIRCLE.outerRadius(grid, grid.size) * cell;
    paint.clearRect(0, 0, size, size);
    const floor = paint.createLinearGradient(0, 0, size, size);
    floor.addColorStop(0, colors.floor);
    floor.addColorStop(1, colors.floorDark);
    circle(paint, center.x, center.y, edge + wall / 2, floor);

    // The turning ring: a shade darker, with arrows going round with it
    const { inner, outer, dir } = L.spin;
    paint.beginPath();
    paint.arc(center.x, center.y, outer, 0, FULL);
    paint.arc(center.x, center.y, inner, 0, FULL, true);
    paint.fillStyle = 'rgba(20, 0, 25, 0.22)';
    paint.fill();
    const mid = (inner + outer) / 2;
    paint.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    paint.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = angle + i * Math.PI / 4;
      const tip = (turn, r) => { const p = at(r, turn); return [p.x, p.y]; };
      paint.beginPath();
      paint.moveTo(...tip(a - dir * 5 / mid, mid - 5));
      paint.lineTo(...tip(a + dir * 5 / mid, mid));
      paint.lineTo(...tip(a - dir * 5 / mid, mid + 5));
      paint.stroke();
    }

    // The start and the checkered finish
    const from = at(middleRadius(grid.size), angleOf(start));
    paint.setLineDash([4, 4]);
    paint.strokeStyle = 'rgba(255,255,255,0.35)';
    paint.beginPath();
    paint.arc(from.x, from.y, radius + 3, 0, FULL);
    paint.stroke();
    paint.setLineDash([]);
    const finish = CIRCLE.outerRadius(grid, 0) * cell - wall / 2;
    for (let i = 2; i > 0; i--) {
      for (let j = 0; j < 8; j++) {
        paint.beginPath();
        paint.moveTo(center.x, center.y);
        paint.arc(center.x, center.y, finish * i / 2, j * Math.PI / 4, (j + 1) * Math.PI / 4);
        paint.fillStyle = (i + j) % 2 === 0 ? 'rgba(255, 255, 255, 0.92)' : '#17181c';
        paint.fill();
      }
    }

    for (const p of pits) {
      const r = CONFIG.pitRadius;
      const shade = paint.createLinearGradient(p.x - r * 0.7, p.y - r * 0.7, p.x + r * 0.7, p.y + r * 0.7);
      shade.addColorStop(0, colors.pitShade);
      shade.addColorStop(0.5, colors.pitFloor);
      shade.addColorStop(1, colors.pitLight);
      circle(paint, p.x, p.y, r, shade);
      circle(paint, p.x, p.y, r * 0.65, colors.pitFloor);
    }

    paint.lineCap = 'round';
    const all = L.wholeWalls.concat(L.spin.walls);
    paint.save();
    paint.translate(2, 3);
    strokeWalls(paint, all.filter((w) => !(w.arc && Math.abs(w.r - edge) < 1)), colors.wallShadow, wall);
    paint.restore();
    strokeWalls(paint, L.wholeWalls, colors.wallEdge, wall);
    strokeWalls(paint, L.wholeWalls, colors.wall, wall - 2);
    strokeWalls(paint, L.spin.walls, '#5d6b82', wall);
    strokeWalls(paint, L.spin.walls, '#c9d6ea', wall - 3);

    // Sticky walls: a purple coating with drips
    for (const p of sticky) {
      const r = p.r - p.face * (wall / 2 + 1);
      const coat = (color, width) => {
        paint.beginPath();
        paint.arc(p.cx, p.cy, r, p.a1, p.a2);
        paint.strokeStyle = color;
        paint.lineWidth = width;
        paint.stroke();
      };
      coat('#8e4fd6', 5);
      const drips = Math.max(2, Math.round((p.a2 - p.a1) * r / 16));
      for (let i = 0; i < drips; i++) {
        const a = p.a1 + (i + 0.5) * (p.a2 - p.a1) / drips;
        circle(paint, p.cx + (r - p.face * 3) * Math.cos(a), p.cy + (r - p.face * 3) * Math.sin(a), i % 2 ? 2.5 : 3.5, '#8e4fd6');
      }
      coat('rgba(235, 215, 255, 0.8)', 1.2);
    }
    paint.lineCap = 'butt';
    setSpin(L, now);
  }

  // Over the ball, once it has been drawn (see rings.js).
  const drawStrings = (paint, at) => drawStickyStrings(paint, sticky, at, radius);

  load();
  restart();

  return {
    restart, play, draw, drawStrings, counts, noises,
    get size() { return size; },
    get ball() { return ball; },
    set ball(b) { ball = b; },
    get tilt() { return tilt; },
    get angle() { return L.spin.angle; },
    get age() { return age; },
    get won() { return won; },
  };
})();
