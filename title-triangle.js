// =============================================================================
// title-triangle.js — the triangle demo maze on the title screen, which title.js plays
// between the square one and the round one. The same kind of pretend person rolls through it:
// off the pinball bumpers, through a turnstile, and through a movable wall that they push out of the way (see
// triangle-obstacles.js). It's always the same run.
// It's only for show: it has nothing to do with the game's own state.
// =============================================================================
'use strict';

const TITLE_TRIANGLE = (() => {
  // The maze, written as in level-data-shapes.js, with its movable wall.
  const DEMO = {
    size: 6,
    walls: '130130311303031130113021111111011110',
    goal: 35,
    flap: { a: 30, b: 20, d: 21 },
    bumpers: 6,
    turnstile: [23, 15], // the two cells it stands between, clear of the bumpers
    wallSide: -1,        // which wall of the hallway the player takes past it (1 or -1)
  };
  const SEED = 31;         // picks the player's little wobbles
  const SLIPS = [2, 7];    // the turns (counted along the run) they come to too fast

  // How the pretend player plays
  const CRUISE = 80;       // how fast they roll on a straight stretch
  const TURN = 28;         // how fast they take a turn
  const BRAKING = 170;     // how hard they slow down for one
  const SHAKY = 0.25;      // degrees their hand can be off by
  const GOAL_TIME = 2;     // seconds the ball stays on the finish
  const GIVE_UP = 40;      // seconds after which the run is cut short

  const BOUNCE = 0.55;     // as in title.js
  const SWING = 0.22;      // seconds the movable wall takes to swing over
  const SEEN_AFTER = 250;  // milliseconds from a bumper being hit until it's seen (the ball is drawn late)
  const cell = CONFIG.cellSize;
  const wall = CONFIG.wallThickness;
  const radius = CONFIG.ballRadius;
  const colors = CONFIG.layerColors[0];

  const within = (v, most) => Math.max(-most, Math.min(most, v));
  const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  let size, maze, tip, walls, bumpers, flap, way, corners, start, goal;
  let ball, tilt, spin, hand, player, age, won, swing;
  let gate, gateAt;          // the turnstile, and the point of the way that goes past it
  let gateLate, gateSeen;    // it's drawn a moment late, like the ball (see title.js)
  const counts = { walls: 0, bumpers: 0, stuck: 0 }; // what has happened, for tuning
  const noises = []; // the sounds of this moment, as [name, loudness], for title.js to play
  let seed = SEED;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // --- Setting up ----------------------------------------------------------------

  const unit = (p) => ({ x: tip.x + p.x * cell, y: tip.y + p.y * cell });
  const middle = (id) => unit(TRIANGLE.middleOf(maze, 0, id));

  function load() {
    const side = DEMO.size * TRI_SIDE;
    size = side + 24;
    tip = { x: size / 2, y: (size - DEMO.size * cell) / 2 };
    maze = readShapeMaze(TRIANGLE, DEMO.size, DEMO.walls);
    const pointAt = ([r, i]) => ({ x: tip.x + (i - r / 2) * TRI_SIDE, y: tip.y + r * cell });
    walls = maze.walls.map(([from, to]) => {
      const a = pointAt(from);
      const b = pointAt(to);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
    corners = [pointAt([0, 0]), pointAt([DEMO.size, 0]), pointAt([DEMO.size, DEMO.size])];
    const world = {
      mazes: [maze], start: 0, goal: DEMO.goal, flaps: [DEMO.flap], noTurnstiles: true,
      obstacles: [{ pins: new Array(DEMO.bumpers), bumps: [] }],
    };
    bumpers = buildBumpers(world, 0, tip);
    const p = TRIANGLE.wallPiece(maze, 0, ...DEMO.turnstile); // the opening between them
    const one = unit({ x: p.x1, y: p.y1 });
    const two = unit({ x: p.x2, y: p.y2 });
    gate = turnstile(one.x, one.y, two.x, two.y);
    [flap] = buildFlaps(maze, [DEMO.flap], tip);
    start = middle(0);
    goal = middle(DEMO.goal);
    // The way through: the middle of each opening between one cell and the next.
    const cells = tryFlaps(maze, 0, DEMO.goal, [DEMO.flap]).path;
    way = cells.slice(1).map((id, i) => {
      const p = TRIANGLE.wallPiece(maze, 0, cells[i], id);
      return unit({ x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 });
    });
    way.push(goal);
    // Past the turnstile they keep to one wall.
    const hub = { x: (gate.x1 + gate.x2) / 2, y: (gate.y1 + gate.y2) / 2 };
    gateAt = way.findIndex((q) => apart(q, hub) < 1);
    const aside = DEMO.wallSide * 11 / (apart({ x: gate.x1, y: gate.y1 }, hub) || 1);
    way[gateAt] = { x: hub.x + (gate.x2 - hub.x) * aside, y: hub.y + (gate.y2 - hub.y) * aside };
  }

  function restart() {
    seed = SEED;
    ball = { ...start, vx: 0, vy: 0 };
    tilt = { x: 0, y: 0 }; // as in the game: x leans up and down, y left and right
    spin = { x: 0, y: 0 };
    hand = { x: 0, y: 0 };
    player = { wait: 0.7, stopped: 0, at: 0, turns: 0 };
    flap.over = 0;
    flap.pushed = 0;
    flap.x2 = flap.from.x;
    flap.y2 = flap.from.y;
    swing = Math.atan2(flap.from.y - flap.y1, flap.from.x - flap.x1);
    for (const b of bumpers) b.hit = -1e9;
    Object.assign(gate, { angle: 0, charge: 0, turning: null });
    gateLate = [];
    gateSeen = 0;
    age = 0;
    won = 0;
    counts.walls = counts.bumpers = counts.stuck = 0;
  }

  // --- The pretend player --------------------------------------------------------

  // Could the ball roll straight to this point? The movable wall doesn't count until it has
  // been pushed: they mean to roll into it.
  function clear(to) {
    const far = apart(ball, to);
    const solid = flap.over ? walls.concat(flap) : walls;
    for (let d = 6; d < far; d += 6) {
      const x = ball.x + (to.x - ball.x) * d / far;
      const y = ball.y + (to.y - ball.y) * d / far;
      for (const w of solid) {
        if (nearest(w, x, y).far < radius + wall / 2 - 1.5) return false;
      }
    }
    return true;
  }

  function nearest(w, x, y) {
    const wx = w.x2 - w.x1;
    const wy = w.y2 - w.y1;
    const t = Math.max(0, Math.min(1, ((x - w.x1) * wx + (y - w.y1) * wy) / (wx * wx + wy * wy)));
    const px = w.x1 + t * wx;
    const py = w.y1 + t * wy;
    return { x: px, y: py, far: Math.hypot(x - px, y - py) };
  }

  function decide() {
    player.wait = 0.04;
    // Head for the furthest point along the way that can be seen from here.
    let see = -1;
    for (let i = Math.min(way.length - 1, player.at + 3); i >= Math.max(0, player.at - 3); i--) {
      if (clear(way[i])) { see = i; break; }
    }
    if (see < 0) see = player.at;
    while (see < way.length - 1 && apart(ball, way[see]) < 14) see++;
    if (!gate.angle) see = Math.min(see, gateAt); // not looking past the turnstile until it has turned
    if (see > player.at) {
      // A turn coming up?
      if (bend(see) > 0.7 && bend(player.at) <= 0.7) player.turns++;
    }
    player.at = see;
    const to = way[see];
    const far = apart(ball, to) || 1;
    const late = SLIPS.includes(player.turns);
    const slowest = bend(see) > 0.7 || see === way.length - 1 ? TURN : CRUISE;
    const speed = late ? CRUISE * 1.35 : Math.min(CRUISE, Math.sqrt(slowest ** 2 + 2 * BRAKING * Math.max(0, far - 6)));
    const want = { x: (to.x - ball.x) / far * speed, y: (to.y - ball.y) / far * speed };

    const toDegrees = (a) => Math.asin(within(a / CONFIG.gravity, 1)) * 180 / Math.PI;
    hand = {
      x: toDegrees(-(want.y - ball.vy) * 4) + (random() * 2 - 1) * SHAKY,
      y: toDegrees((want.x - ball.vx) * 4) + (random() * 2 - 1) * SHAKY,
    };

    if (player.stopped > 0.5) {
      // Up against something: back off toward the last point, and have another go.
      const back = way[Math.max(0, see - 1)];
      const d = apart(ball, back) || 1;
      hand = { x: -(back.y - ball.y) / d * CONFIG.maxTilt, y: (back.x - ball.x) / d * CONFIG.maxTilt };
      player.wait = 0.25;
      player.stopped = 0;
      player.at = Math.max(0, see - 1);
      counts.stuck++;
    }

    const len = Math.hypot(hand.x, hand.y);
    if (len > CONFIG.maxTilt) {
      hand.x *= CONFIG.maxTilt / len;
      hand.y *= CONFIG.maxTilt / len;
    }
  }

  // How sharply the way turns at point i, in radians.
  function bend(i) {
    if (i >= way.length - 1) return 0;
    const before = i ? way[i - 1] : start;
    const one = Math.atan2(way[i].y - before.y, way[i].x - before.x);
    const two = Math.atan2(way[i + 1].y - way[i].y, way[i + 1].x - way[i].x);
    return Math.abs(Math.atan2(Math.sin(two - one), Math.cos(two - one)));
  }

  // --- Physics -------------------------------------------------------------------

  // A push from the side it can go swings the movable wall over (see pushFlap).
  function push() {
    if (flap.pushed && age - flap.pushed < 0.3) return;
    if (nearest(flap, ball.x, ball.y).far >= radius + wall / 2) return;
    const n = flap.into[flap.over];
    if ((ball.x - flap.x1) * n.x + (ball.y - flap.y1) * n.y >= 0 || ball.vx * n.x + ball.vy * n.y < 15) return;
    flap.pushed = age;
    flap.over = 1 - flap.over;
    const end = flap.over ? flap.to : flap.from;
    flap.x2 = end.x;
    flap.y2 = end.y;
    ball.vx *= 0.8;
    ball.vy *= 0.8;
    noises.push(['flap']);
  }

  function hit(w, reach) {
    const p = nearest(w, ball.x, ball.y);
    if (p.far >= reach || p.far === 0) return;
    const nx = (ball.x - p.x) / p.far;
    const ny = (ball.y - p.y) / p.far;
    ball.x = p.x + nx * reach;
    ball.y = p.y + ny * reach;
    const into = ball.vx * nx + ball.vy * ny;
    if (into >= 0) return;
    if (w.bumper) { // off it goes, as in the game
      const away = Math.max(BUMPER_KICK, -into);
      ball.vx += (away - into) * nx;
      ball.vy += (away - into) * ny;
      w.hit = performance.now() + SEEN_AFTER;
      counts.bumpers++;
      noises.push(['bumper']);
      return;
    }
    if (into < -40) counts.walls++;
    if (-into > CONFIG.restingSpeed * 2) noises.push(['wall', Math.min(1, -into / 300)]); // as in the game
    const spring = into < -CONFIG.restingSpeed ? BOUNCE : 0;
    ball.vx -= (1 + spring) * into * nx;
    ball.vy -= (1 + spring) * into * ny;
  }

  // One moment of play. True = the run is over.
  function play(dt) {
    age += dt;
    if (age > GIVE_UP) return true;

    // The movable wall swings toward the place it has been pushed to.
    const end = flap.over ? flap.to : flap.from;
    const turn = Math.atan2(end.y - flap.y1, end.x - flap.x1) - swing;
    const left = Math.atan2(Math.sin(turn), Math.cos(turn));
    swing += within(left, Math.PI / 3 / SWING * dt);

    if (won) {
      // The finish holds on to the ball, and the maze is let level.
      hand = { x: 0, y: 0 };
      ball.vx += (100 * (goal.x - ball.x) - 16 * ball.vx) * dt;
      ball.vy += (100 * (goal.y - ball.y) - 16 * ball.vy) * dt;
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
        const friction = 1 - CONFIG.rollingFriction * h;
        ball.vx *= friction;
        ball.vy *= friction;
      }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      push();
      for (let pass = 0; pass < 2; pass++) {
        for (const w of walls) hit(w, radius + wall / 2);
        hit(flap, radius + wall / 2);
      }
      for (const b of bumpers) hit(b, radius + b.half);
      applyTurnstiles(h, [gate], ball, tilt, (name) => noises.push([name]));
      if (!gate.turning) hit(gate, radius + gate.half);
    }
    gateLate.push(gate.angle);
    if (gateLate.length > 18) gateSeen = gateLate.shift();
    if (!won && apart(ball, goal) < 12) {
      won = dt;
      noises.push(['win']);
    }
    return false;
  }

  // --- Drawing -------------------------------------------------------------------

  function outline(paint) {
    paint.beginPath();
    corners.forEach((p, i) => (i ? paint.lineTo(p.x, p.y) : paint.moveTo(p.x, p.y)));
    paint.closePath();
  }

  function lines(paint, color, width) {
    paint.beginPath();
    for (const w of walls) {
      paint.moveTo(w.x1, w.y1);
      paint.lineTo(w.x2, w.y2);
    }
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.stroke();
  }

  // Everything but the ball, with the movable wall at `angle`. The look is the game's.
  function draw(paint, angle) {
    paint.clearRect(0, 0, size, size);
    // The board: its own dark rim, since the tray behind it is square.
    paint.lineJoin = 'round';
    // The side of the board, under it, so that it has some thickness to lean.
    paint.save();
    paint.translate(0, 7);
    outline(paint);
    paint.strokeStyle = '#4a0907';
    paint.lineWidth = 22;
    paint.stroke();
    paint.restore();
    outline(paint);
    paint.strokeStyle = '#74110f';
    paint.lineWidth = 22;
    paint.stroke();
    const floor = paint.createLinearGradient(0, tip.y, size, size - tip.y);
    floor.addColorStop(0, colors.floor);
    floor.addColorStop(1, colors.floorDark);
    paint.fillStyle = floor;
    paint.fill();
    paint.lineJoin = 'miter';

    // The start and the checkered finish
    paint.setLineDash([4, 4]);
    paint.strokeStyle = 'rgba(255,255,255,0.35)';
    paint.lineWidth = 2;
    paint.beginPath();
    paint.arc(start.x, start.y, radius + 3, 0, Math.PI * 2);
    paint.stroke();
    paint.setLineDash([]);
    const { r, k } = TRIANGLE.cellAt(DEMO.goal);
    const points = TRIANGLE.cornersOf(r, k).map(([row, i]) => ({ x: tip.x + (i - row / 2) * TRI_SIDE, y: tip.y + row * cell }));
    paint.save();
    paint.beginPath();
    points.forEach((p, i) => (i ? paint.lineTo(p.x, p.y) : paint.moveTo(p.x, p.y)));
    paint.clip();
    for (let i = -5; i < 5; i++) {
      for (let j = -5; j < 5; j++) {
        paint.fillStyle = (i + j) % 2 ? 'rgba(20,20,24,0.88)' : 'rgba(255,255,255,0.92)';
        paint.fillRect(goal.x + i * 7, goal.y + j * 7, 7, 7);
      }
    }
    paint.restore();

    paint.lineCap = 'round';
    paint.save();
    paint.translate(2, 3);
    lines(paint, colors.wallShadow, wall);
    paint.restore();
    lines(paint, colors.wallEdge, wall);
    lines(paint, colors.wall, wall - 2);
    paint.lineCap = 'butt';
    drawTriangleObstacles(bumpers.concat({ ...gate, angle: gateSeen }, { ...flap, angle, pushed: 0 }), paint);
  }

  load();
  restart();

  return {
    restart, play, draw, counts, noises,
    boost: 2.3, // its pointed board shows a lean less than the others do (see title.js)
    drawStrings() {},
    get size() { return size; },
    get ball() { return ball; },
    set ball(b) { ball = b; },
    get tilt() { return tilt; },
    get angle() { return swing; },
    get age() { return age; },
    get won() { return won; },
  };
})();
