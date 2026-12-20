// =============================================================================
// title.js — the little maze on the title screen, played by a pretend person, so it
// looks like a video of someone who's good at it: they roll smoothly, brake for the turns
// and steer around things, but slip up a couple of times (running into a wall at a turn).
// They fetch the pad that turns the rotating section (see gates.js), then head for the
// finish. The ball moves by the same kind of physics as in the game, and the little maze
// tilts along with the push on the ball. When the run is over, the triangle maze gets its turn
// (see title-triangle.js), then the round one (title-circle.js), then this one again. Each is
// always the same maze and the same run.
// It has the game's sounds too (once the browser allows any: see sound.js).
// It's only for show: it has nothing to do with the game's own state.
// =============================================================================
'use strict';

{
  const CELLS = 5;           // the little maze is this many cells each way
  const GOAL_TIME = 2;       // seconds the ball stays on the finish before the next maze
  const GIVE_UP = 40;        // seconds after which a maze is swapped anyway

  // The maze, written as in level-data.js. The pin is row, column, and the side (x, y) it's
  // against; the bump is row, column, and 1 if it runs up and down. The section and the pad
  // are written as in a level (see gates.js).
  const DEMO = {
    h: ['11111', '10000', '01110', '00001', '11010', '11111'],
    v: ['101001', '101011', '110101', '101101', '100001'],
    goal: [1, 3],
    pins: [[2, 0, -1, 0]],
    bumps: [[4, 3, 1]],
    gate: { gx: 3, gy: 1, arms: 'ne', turn: 2, color: 0 },
    pad: { r: 4, c: 0, way: 'w' },
  };
  const SEED = 300922;       // picks the player's little wobbles, and the turn they overshoot

  const PACE = 1.2;          // how fast the run is played back (1 = as the physics has it)
  const TILT_SHOWN = 1.6;    // how far the little maze leans for the player's tilt (more = bolder)

  // How the pretend player plays
  const CRUISE = 90;         // how fast they roll on a straight stretch
  const TURN = 30;           // how fast they take a turn
  const BRAKING = 180;       // how hard they slow down for one. Lower = they start sooner
  const SHAKY = 0.25;        // degrees their hand can be off by (more = jittery)
  const SLIPS = true;        // false = they never make a mistake

  const MOST_SHOWN = 14;     // degrees: the most it ever leans
  const BOUNCE = 0.55;       // share of its speed the ball keeps coming off a wall (game: 0.5)
  const BUMP_SPEED = 90;     // speed needed to roll over the bump (lower than in the game)
  const cell = CONFIG.cellSize;
  const wall = CONFIG.wallThickness;
  const radius = CONFIG.ballRadius;
  const margin = 10;
  const size = CELLS * cell + margin * 2;
  const colors = CONFIG.layerColors[0];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SIDES = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // x, y: up, down, left, right

  const picture = document.getElementById('title-maze');
  const paint = picture.getContext('2d');
  const tray = titleScene.querySelector('.title-tray');

  const key = ({ r, c }) => `${r},${c}`;
  const middle = ({ r, c }) => ({ x: margin + (c + 0.5) * cell, y: margin + (r + 0.5) * cell });
  // Numbers that look random but are the same every time, so the run repeats exactly.
  let seed = SEED;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const between = ([low, high]) => low + random() * (high - low);
  const within = (v, most) => Math.max(-most, Math.min(most, v));

  let maze, way, obstacles, solid; // the maze
  let ball, tilt, spin, hand, player, age, won; // the game being played on it
  // The tilt on screen eases after the player's in two stages, so none of the small quick
  // corrections show. The ball is drawn a moment late to match.
  const soft = { x: 0, y: 0 };
  const shown = { x: 0, y: 0 };
  const LATE = 18;           // how many steps late the ball is drawn
  let trail = [];            // where the ball has just been, step by step
  const counts = { walls: 0, bumps: 0, presses: 0 }; // what has happened, for tuning
  const noises = [];         // the sounds of this moment, as [name, loudness]
  let pad, turned;          // the pad in pixels, and whether the section has been turned
  // What's drawn of the section. Like the ball, it runs a moment late, so it turns as the ball is
  // seen to reach the pad.
  let seenTurned = false, swing = 0;

  // --- Setting up the maze -------------------------------------------------------

  // The cells on the way from one cell to another.
  function route(m, start, end) {
    const next = new Map([[key(end), null]]);
    const queue = [end];
    for (const at of queue) {
      for (const [x, y] of SIDES) {
        const from = { r: at.r + y, c: at.c + x };
        const dir = y ? (y > 0 ? 'down' : 'up') : (x > 0 ? 'right' : 'left');
        if (!canMove(m, at.r, at.c, dir) || next.has(key(from))) continue;
        next.set(key(from), at);
        queue.push(from);
      }
    }
    const cells = [start];
    while (next.get(key(cells[cells.length - 1]))) cells.push(next.get(key(cells[cells.length - 1])));
    return cells;
  }

  function buildObstacles() {
    obstacles = { pins: [], bumps: [], onWay: new Map() }; // onWay: by index on the way
    const onRoute = (kind, r, c, side) => {
      const i = way.findIndex((at) => at.r === r && at.c === c);
      if (i >= 0) obstacles.onWay.set(i, { kind, side });
    };
    for (const [r, c, x, y] of DEMO.pins) {
      const m = middle({ r, c });
      const out = cell / 2 - wall / 2 - CONFIG.pinLength / 2 + 1; // how far its middle is from the cell's
      const w = x ? CONFIG.pinLength + 2 : CONFIG.pinThickness;
      const h = y ? CONFIG.pinLength + 2 : CONFIG.pinThickness;
      obstacles.pins.push([m.x + x * out - w / 2, m.y + y * out - h / 2, w, h]);
      onRoute('pin', r, c, [x, y]);
    }
    for (const [r, c, across] of DEMO.bumps) {
      obstacles.bumps.push({ ...middle({ r, c }), across: !!across, side: 0 });
      onRoute('bump', r, c);
    }
  }

  function wallBoxes() {
    const boxes = [];
    for (let line = 0; line <= CELLS; line++) {
      for (let i = 0; i < CELLS; i++) {
        if (maze.h[line][i]) boxes.push([margin + i * cell - wall / 2, margin + line * cell - wall / 2, cell + wall, wall]);
        if (maze.v[i][line]) boxes.push([margin + line * cell - wall / 2, margin + i * cell - wall / 2, wall, cell + wall]);
      }
    }
    return boxes;
  }

  // The walls and the pad the ball can run into, with the section as it is now.
  function solidBoxes() {
    const { gx, gy } = DEMO.gate;
    const x = margin + gx * cell;
    const y = margin + gy * cell;
    const arms = gateArms(DEMO.gate, turned).map((dir) => ({
      n: [x - wall / 2, y - cell - wall / 2, wall, cell + wall],
      s: [x - wall / 2, y - wall / 2, wall, cell + wall],
      w: [x - cell - wall / 2, y - wall / 2, cell + wall, wall],
      e: [x - wall / 2, y - wall / 2, cell + wall, wall],
    }[dir]));
    return wallBoxes().concat(obstacles.pins, arms, [[pad.x, pad.y, pad.w, pad.h]]);
  }

  // The points the player rolls the ball through: the middle of each cell on the way, but
  // to one side where there's a pin, and right up to the pad.
  function plan() {
    const points = [];
    way.forEach((at, i) => {
      const m = middle(at);
      if (at.r === DEMO.pad.r && at.c === DEMO.pad.c) {
        const [x, y] = SIDES['nswe'.indexOf(DEMO.pad.way)];
        const reach = cell / 2 - wall / 2 - PAD_DEPTH - radius + 4;
        points.push({ x: m.x + x * reach, y: m.y + y * reach, pad: true });
        return;
      }
      const here = obstacles.onWay.get(i);
      if (!here || here.kind === 'bump') {
        points.push({ ...m, fast: !!here });
        return;
      }
      const [a, b] = [way[i - 1], way[i + 1]];
      const [ax, ay] = [(b.c - a.c) / 2, (b.r - a.r) / 2];
      const [sx, sy] = here.side;
      for (const d of [-18, 18]) points.push({ x: m.x + ax * d - sx * 10, y: m.y + ay * d - sy * 10 });
    });

    // Which way each stretch goes, and which points are turns
    points.forEach((p, i) => {
      const next = points[i + 1];
      const prev = points[i - 1];
      if (!next || !prev) return;
      const one = Math.atan2(p.y - prev.y, p.x - prev.x);
      const two = Math.atan2(next.y - p.y, next.x - p.x);
      p.turn = Math.abs(Math.atan2(Math.sin(two - one), Math.cos(two - one))) > 1;
    });

    // The slips: two turns they come into too fast.
    const turns = points.filter((p) => p.turn && !p.pad);
    for (let i = 0; SLIPS && i < 2 && turns.length; i++) turns.splice(Math.floor(random() * turns.length), 1)[0].late = true;
    return points;
  }

  // Back to the start: the same maze, and the same run through it.
  function restart() {
    seed = SEED;
    buildObstacles();
    turned = false;
    solid = solidBoxes();
    ball = { ...middle(maze.start), vx: 0, vy: 0 };
    tilt = { x: 0, y: 0 }; // as in the game: x leans up and down, y left and right
    spin = { x: 0, y: 0 };
    hand = { x: 0, y: 0 }; // where the player is trying to hold it
    player = { points: plan(), at: 1, wait: 0.7, since: 0, stopped: 0, rock: false };
    age = 0;
    won = 0;
  }

  // --- The pretend player --------------------------------------------------------

  // Looks at where the ball is and going, and decides how to hold the maze for the next moment.
  function decide() {
    player.wait = 0.04;
    const { points } = player;
    let to = points[player.at];
    let from = points[player.at - 1];
    // On to the next point once this one is reached, or passed.
    const passed = () => (ball.x - to.x) * (to.x - from.x) + (ball.y - to.y) * (to.y - from.y) > 0;
    const off = () => Math.hypot(ball.x - to.x, ball.y - to.y);
    // (Not past the pad's point until the pad has been bumped.)
    while (player.at < points.length - 1 && (to.pad ? turned : off() < 7 || (passed() && off() < 20))) {
      from = to;
      to = points[++player.at];
      player.since = 0;
    }

    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const ux = (to.x - from.x) / length;
    const uy = (to.y - from.y) / length;
    const along = (to.x - ball.x) * ux + (to.y - ball.y) * uy; // still to go
    const aside = (ball.x - to.x) * -uy + (ball.y - to.y) * ux; // off the line
    const turning = to.turn || player.at === points.length - 1;
    let slowest = turning ? TURN : CRUISE;
    if (to.late) slowest = CRUISE * 1.4;
    let speed = Math.min(to.late ? slowest : CRUISE, Math.sqrt(slowest ** 2 + 2 * BRAKING * Math.max(0, along)));
    if (to.fast) speed = 140; // a run at the bump

    // Along the stretch, and back onto its line. Far off it, straight for the point instead.
    let wantX = ux * speed + uy * aside * 5;
    let wantY = uy * speed - ux * aside * 5;
    if (Math.abs(aside) > 20 || along < -4) {
      const far = off() || 1;
      wantX = (to.x - ball.x) / far * Math.min(speed, 80);
      wantY = (to.y - ball.y) / far * Math.min(speed, 80);
    }

    const toDegrees = (a) => Math.asin(within(a / CONFIG.gravity, 1)) * 180 / Math.PI;
    hand = {
      x: toDegrees(-(wantY - ball.vy) * 4) + between([-SHAKY, SHAKY]),
      y: toDegrees((wantX - ball.vx) * 4) + between([-SHAKY, SHAKY]),
    };

    if (player.stopped > 0.6) {
      // Stopped against something (the bump, often): back off and have another go.
      hand = { x: uy * CONFIG.maxTilt, y: -ux * CONFIG.maxTilt };
      player.wait = 0.35;
      player.stopped = 0;
    }

    const len = Math.hypot(hand.x, hand.y);
    if (len > CONFIG.maxTilt) {
      hand.x *= CONFIG.maxTilt / len;
      hand.y *= CONFIG.maxTilt / len;
    }
  }
  // --- Physics -------------------------------------------------------------------

  function bounceOff(px, py, reach) {
    const dx = ball.x - px;
    const dy = ball.y - py;
    const far = Math.hypot(dx, dy);
    if (far >= reach || far === 0) return;
    const nx = dx / far;
    const ny = dy / far;
    ball.x = px + nx * reach;
    ball.y = py + ny * reach;
    const into = ball.vx * nx + ball.vy * ny;
    if (into >= 0) return;
    const spring = into < -CONFIG.restingSpeed ? BOUNCE : 0;
    if (into < -40) counts.walls++;
    if (-into > CONFIG.restingSpeed * 2) noises.push(['wall', Math.min(1, -into / 300)]); // as in the game
    ball.vx -= (1 + spring) * into * nx;
    ball.vy -= (1 + spring) * into * ny;
  }

  // How far up the bump the ball is: 0 = on the floor, 1 = on top.
  function onBump() {
    return Math.max(0, ...obstacles.bumps.map((b) => {
      const off = Math.abs(b.across ? ball.x - b.x : ball.y - b.y);
      const along = Math.abs(b.across ? ball.y - b.y : ball.x - b.x);
      return along > cell / 2 ? 0 : 1 - off / (CONFIG.bumpWidth / 2);
    }));
  }

  // The bump, as in the game (see applyBumps in game.js).
  function obstaclesPush(h) {
    const half = CONFIG.bumpWidth / 2;
    for (const b of obstacles.bumps) {
      const off = b.across ? ball.x - b.x : ball.y - b.y;
      const along = b.across ? ball.y - b.y : ball.x - b.x;
      if (Math.abs(along) > cell / 2 || Math.abs(off) >= half) {
        b.side = 0;
        continue;
      }
      const side = Math.sign(off);
      const v = b.across ? 'vx' : 'vy';
      if (b.side && side && side !== b.side) { // over the top
        ball[v] *= CONFIG.bumpKeep;
        counts.bumps++;
        noises.push(['bump']);
      }
      if (side) b.side = side;
      ball[v] += side * (BUMP_SPEED * BUMP_SPEED) / CONFIG.bumpWidth * h;
    }
  }

  // Bumping the pad turns the section, once.
  function pressPad() {
    if (turned) return;
    const gap = Math.hypot(ball.x - Math.max(pad.x, Math.min(pad.x + pad.w, ball.x)),
      ball.y - Math.max(pad.y, Math.min(pad.y + pad.h, ball.y)));
    if (gap > radius + 0.5) return;
    turned = true;
    counts.presses++;
    noises.push(['switch']);
    solid = solidBoxes();
  }

  // One moment of play.
  function play(dt) {
    age += dt;
    if (age > GIVE_UP) return true; // the run is over
    const goal = middle(maze.goal);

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
      player.since += dt;
      player.stopped = age > 1 && Math.hypot(ball.vx, ball.vy) < 30 ? player.stopped + dt : 0;
    }

    // Hands don't move a board in an instant: it swings toward where they want it.
    for (const axis of ['x', 'y']) {
      spin[axis] += (900 * (hand[axis] - tilt[axis]) - 58 * spin[axis]) * dt;
      tilt[axis] += spin[axis] * dt;
    }

    const steps = 8;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      if (!won) {
        ball.vx += CONFIG.gravity * Math.sin(tilt.y * Math.PI / 180) * h;
        ball.vy -= CONFIG.gravity * Math.sin(tilt.x * Math.PI / 180) * h;
        obstaclesPush(h);
        const friction = 1 - CONFIG.rollingFriction * h;
        ball.vx *= friction;
        ball.vy *= friction;
      }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      pressPad();
      for (const [x, y, w, t] of solid) {
        bounceOff(Math.max(x, Math.min(x + w, ball.x)), Math.max(y, Math.min(y + t, ball.y)), radius);
      }
    }
    if (!won && Math.abs(ball.x - goal.x) < 14 && Math.abs(ball.y - goal.y) < 14) {
      won = dt;
      noises.push(['win']);
    }
    return false;
  }

  // --- Drawing -------------------------------------------------------------------

  function box(x, y, w, h, r) {
    paint.beginPath();
    paint.roundRect ? paint.roundRect(x, y, w, h, r) : paint.rect(x, y, w, h);
  }

  function disc(x, y, r, fill) {
    paint.fillStyle = fill;
    paint.beginPath();
    paint.arc(x, y, r, 0, Math.PI * 2);
    paint.fill();
  }

  // The canvas, scaled so a maze this many units across fills it. False = it isn't on screen.
  function fit(across) {
    // As sharp as the screen can show, at whatever size style.css gives it.
    const pixels = Math.round(picture.getBoundingClientRect().width * (window.devicePixelRatio || 1));
    if (!pixels) return false;
    if (picture.width !== pixels) picture.width = picture.height = pixels;
    paint.setTransform(pixels / across, 0, 0, pixels / across, 0, 0);
    return true;
  }

  function drawPicture() {
    if (!fit(size)) return;
    const floor = paint.createLinearGradient(0, 0, size, size);
    floor.addColorStop(0, colors.floor);
    floor.addColorStop(1, colors.floorDark);
    paint.fillStyle = floor;
    paint.fillRect(0, 0, size, size);

    // The start and the checkered finish
    const start = middle(maze.start);
    paint.setLineDash([4, 4]);
    paint.strokeStyle = 'rgba(255,255,255,0.35)';
    paint.lineWidth = 2;
    paint.beginPath();
    paint.arc(start.x, start.y, radius + 3, 0, Math.PI * 2);
    paint.stroke();
    paint.setLineDash([]);
    const goal = middle(maze.goal);
    const check = 7;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        paint.fillStyle = (i + j) % 2 ? 'rgba(20,20,24,0.88)' : 'rgba(255,255,255,0.92)';
        paint.fillRect(goal.x + (i - 2) * check, goal.y + (j - 2) * check, check, check);
      }
    }

    for (const b of obstacles.bumps) {
      const half = CONFIG.bumpWidth / 2;
      const long = cell - wall - CONFIG.bumpWallGap * 2;
      paint.save();
      paint.translate(b.x, b.y);
      if (b.across) paint.rotate(Math.PI / 2);
      const hump = paint.createLinearGradient(0, -half, 0, half);
      [colors.bumpFoot, colors.bumpSide, colors.bumpTop, colors.bumpSide, colors.bumpFoot]
        .forEach((shade, i) => hump.addColorStop(i / 4, shade));
      paint.fillStyle = hump;
      box(-long / 2, -half, long, half * 2, half);
      paint.fill();
      paint.fillStyle = colors.bumpLine;
      paint.fillRect(-long / 2 + half, -0.75, long - half * 2, 1.5);
      paint.restore();
    }

    const fixed = wallBoxes().concat(obstacles.pins);
    paint.fillStyle = colors.wallShadow;
    for (const [x, y, w, h] of fixed) { box(x + 2, y + 3, w, h, 3); paint.fill(); }
    paint.strokeStyle = colors.wallEdge;
    paint.lineWidth = 1;
    paint.fillStyle = colors.wall;
    for (const [x, y, w, h] of fixed) { box(x, y, w, h, 3); paint.fill(); paint.stroke(); }
    drawSection();

    drawBall(radius * (1 + 0.15 * onBump())); // closer to you on top of the bump
  }

  function drawBall(r) {
    disc(ball.x + 3, ball.y + 4, r, 'rgba(60, 0, 0, 0.4)');
    const steel = paint.createRadialGradient(ball.x - r * 0.35, ball.y - r * 0.35, 1, ball.x, ball.y, r);
    steel.addColorStop(0, '#fff');
    steel.addColorStop(0.35, '#d5d9de');
    steel.addColorStop(0.75, '#7d848c');
    steel.addColorStop(1, '#4a4f55');
    disc(ball.x, ball.y, r, steel);
  }

  // The pad and the rotating section, looking as in the game (see gates.js).
  function drawSection() {
    const c = GATE_COLORS[DEMO.gate.color];
    paint.fillStyle = c.fill;
    paint.strokeStyle = c.dark;
    paint.lineWidth = 1;
    box(pad.x, pad.y, pad.w, pad.h, 2);
    paint.fill();
    paint.stroke();
    for (const at of [-10, 0, 10]) {
      const along = pad.w > pad.h;
      disc(pad.x + pad.w / 2 + (along ? at : 0), pad.y + pad.h / 2 + (along ? 0 : at), 1.6, c.dark);
    }

    const x = margin + DEMO.gate.gx * cell;
    const y = margin + DEMO.gate.gy * cell;
    const arms = (dx, dy, fill, edge) => {
      for (const dir of gateArms(DEMO.gate, seenTurned)) {
        paint.save();
        paint.translate(x + dx, y + dy);
        paint.rotate(swing + WAYS.indexOf(dir) * Math.PI / 2); // 0 = pointing up
        box(-wall / 2, -cell - wall / 2, wall, cell + wall, 3);
        paint.fillStyle = fill;
        paint.fill();
        if (edge) {
          paint.strokeStyle = edge;
          paint.lineWidth = 1;
          paint.stroke();
        }
        paint.restore();
      }
    };
    arms(2, 3, colors.wallShadow);
    arms(0, 0, c.fill, c.edge);
    disc(x, y, 8, c.fill);
    paint.strokeStyle = c.dark;
    paint.lineWidth = 2;
    paint.stroke();
    disc(x, y, 2.5, c.dark);
  }

  // Whose turn it is: the square maze (null), then the triangle one, then the round one.
  const TURNS = [null, TITLE_TRIANGLE, TITLE_CIRCLE];
  let turn = 0;
  let other = null;
  function nextMaze() {
    turn = (turn + 1) % TURNS.length;
    other = TURNS[turn];
    if (other) other.restart();
    else restart();
    tray.classList.toggle('round', other === TITLE_CIRCLE);
    tray.classList.toggle('triangle', other === TITLE_TRIANGLE);
    trail = [];
  }

  let before = performance.now();
  let owed = 0; // time not yet played
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.033, Math.max(0, (now - before) / 1000));
    before = now;
    if (titleScene.hidden) return;

    // For people who've asked their device for less motion, the picture stands still.
    // Always in steps of the same length, so every screen shows the same run.
    if (!calm.matches) {
      for (owed += dt * PACE; owed >= 1 / 60; owed -= 1 / 60) {
        if (other ? other.play(1 / 60) : play(1 / 60)) nextMaze();
        const now = other ? other.ball : ball;
        // Sounds go along with the ball, so they're heard when it's seen to do the thing.
        const heard = (other ? other.noises : noises).splice(0);
        // `angle` is where the other mazes' moving part is: the turning ring, or the movable wall.
        trail.push({ x: now.x, y: now.y, turned, angle: other ? other.angle : 0, heard });
        if (trail.length > LATE + 2) trail.shift();
        for (const [name, loudness] of trail[0].heard.splice(0)) playSound(name, loudness);
      }
    }
    const follow = Math.min(1, 4.5 * dt);
    const lean = other ? other.tilt : tilt;
    for (const axis of ['x', 'y']) {
      // A maze can ask to be shown leaning more (`boost`), within reason.
      const aim = lean[axis] * TILT_SHOWN * ((other && other.boost) || 1);
      soft[axis] += (Math.max(-MOST_SHOWN, Math.min(MOST_SHOWN, aim)) - soft[axis]) * follow;
      shown[axis] += (soft[axis] - shown[axis]) * follow;
    }
    tray.style.transform = calm.matches ? '' : `perspective(700px) rotateX(${shown.x}deg) rotateY(${shown.y}deg)`;
    // Drawn part of the way between two steps, so it moves evenly on any screen.
    const [a, b = a] = trail;
    const part = Math.max(0, Math.min(1, owed * 60));
    const real = ball; // the square maze's own
    ball = a ? { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part } : other ? other.ball : real;

    if (other) {
      if (fit(other.size)) {
        // The shorter way round from one angle to the next.
        const step = a ? Math.atan2(Math.sin(b.angle - a.angle), Math.cos(b.angle - a.angle)) : 0;
        other.draw(paint, a ? a.angle + step * part : other.angle);
        drawBall(radius);
        other.drawStrings(paint, ball);
      }
    } else {
      if (a && a.turned !== seenTurned) {
        seenTurned = a.turned;
        swing = seenTurned ? -DEMO.gate.turn * Math.PI / 2 : 0; // back at once on a new run
      }
      swing = Math.sign(swing) * Math.max(0, Math.abs(swing) - dt * PACE * (Math.PI / 2) / GATE_TURN_TIME);
      drawPicture();
    }
    ball = real;
  }

  const rows = (text) => text.map((row) => [...row].map((c) => c === '1'));
  const [r, c] = DEMO.goal;
  maze = { size: CELLS, h: rows(DEMO.h), v: rows(DEMO.v), start: { r: 0, c: 0 }, goal: { r, c } };
  const button = { r: DEMO.pad.r, c: DEMO.pad.c };
  way = route(mazeWithGates(maze, [DEMO.gate], [false]), maze.start, button)
    .concat(route(mazeWithGates(maze, [DEMO.gate], [true]), button, maze.goal).slice(1));
  pad = padRect({ ...middle(button), way: DEMO.pad.way });
  restart();
  requestAnimationFrame(animate);
}
