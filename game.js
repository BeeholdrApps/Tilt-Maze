// =============================================================================
// game.js — the tilt maze game: input, tilting, ball physics, and drawing.
//
// How it works, in short:
//   1. Arrow keys set a "target tilt" (max CONFIG.maxTilt degrees).
//   2. The board's actual tilt eases toward that target, and the page shows it
//      by rotating the board in 3D with CSS.
//   3. Gravity pulls the ball "downhill": the steeper the tilt, the faster it
//      speeds up. Walls stop it and make it bounce a little.
//   4. The maze is a level (levels.js) or random (layers.js), with one or two layers. With two, holes on layer 1 drop the
//      ball to layer 2; pads on layer 2 send it back up. Reach the checkered
//      finish zone on layer 1 to win.
// =============================================================================
'use strict';

// -----------------------------------------------------------------------------
// SETTINGS: change these numbers to tune how the game feels.
// -----------------------------------------------------------------------------
const CONFIG = {
  // --- Maze layout ---
  // The maze size comes from the settings menu. Which holes each size gets is set by
  // LAYER_PLANS and LAYER_LAYOUTS at the top of layers.js.
  loopBranchMinCells: 4, // branches this big that lead nowhere get joined back up into a
                         // loop, so they become an alternative route (0 = off)
  cellSize: 48,        // pixels per cell
  wallThickness: 8,    // pixels
  frameMargin: 22,     // clear plastic border around the maze, pixels
  smallBoardZoom: 0.4, // how much small mazes are enlarged on screen (looks only):
                       // 0 = cells always look the same size, 1 = every maze fills the space

  // Hallways are cellSize - wallThickness = 40 pixels wide. The ball and the holes
  // are half that (20 pixels across), leaving room to steer around obstacles.
  ballRadius: 10,      // pixels
  holeRadius: 10,      // pixels
  holeOffset: 10,      // pixels a hole sits off the middle of its hallway, so it can be dodged
  teleportTime: 0.25,  // seconds for each half of the drop between layers (fade out, fade in)

  // --- Obstacles setting ---
  // Easy:   a couple of each on the route, to practice on without real difficulty.
  // Normal: takes some skill.
  // Hard:   only a few more than Normal, so it doesn't look cluttered. The challenge
  //         comes from `combos`: obstacles placed close together so they work as a team.
  // Pins and bumps are compared with Normal. Pitfalls are counted per bump. `min` is the
  // fewest each layer gets if they fit, so that small layers aren't left empty.
  obstacleAmount: {
    easy:   { pins: 0.2, bumps: 0.2, pitsPerBump: 1 },
    normal: { pins: 1, bumps: 1, pitsPerBump: 1, min: { pins: 3, bumps: 1, pits: 2 } },
    hard:   { pins: 1.15, bumps: 1, pitsPerBump: 1.2, combos: true, min: { pins: 4, bumps: 1, pits: 2 } },
  },
  // Small layers use these instead. With so few obstacles, "15% more" would hardly
  // show, so Normal and Hard are further apart here.
  smallLayerSize: 6,   // layers up to this many cells per side count as small
  smallLayerAmount: {
    easy:   { pins: 0.2, bumps: 0.2, pitsPerBump: 1 },
    normal: { pins: 0.75, bumps: 0.7, pitsPerBump: 1, min: { pins: 2, bumps: 1, pits: 2 } },
    hard:   { pins: 1.6, bumps: 1.5, pitsPerBump: 1.2, combos: true, min: { pins: 5, bumps: 1, pits: 2 } },
  },
  obstacleSpacing: 1.6, // on Easy and Normal, a pin, a bump and a pitfall stay at least this far
                       // apart (in cells, between their middles), so they don't clump together:
                       // about a cell between them. Hard has none: its obstacles work together.
                       // (1.2 = just never in the same cell, 2.1 = not even in neighbouring cells)
  tinyLayerSize: 4,    // layers with no more floor than this many cells per side (a 4×4, or a
                       // triangle 5) get just 1 pitfall at least on Normal, instead of 2
  twoLayerPitShare: 0.5, // two-layer mazes get this share of the pitfalls (0.5 = half, 0 = none),
                         // since their holes are obstacles too

  // --- Pins: short stubs sticking out of the walls ---
  // How many pins a straight hallway gets, by its length in cells:
  // (2-cell hallways get none, so the maze doesn't get too crowded.)
  //            length:  0  1  2  3  4  5  6  7+
  pinsPerRun:          [0, 0, 0, 1, 1, 2, 2, 3],
  pinLength: 12,       // pixels a pin sticks out from the wall
  pinThickness: 6,     // pixels

  // --- Bumps: ridges across a hallway that need speed to get over ---
  bumpMinRunLength: 4, // only straight hallways at least this many cells long get a bump
  bumpChance: 1,       // chance (0 to 1) that such a hallway gets one
  bumpRunUp: 2,        // cells of straight hallway kept clear on each side of a bump
  bumpWidth: 10,       // pixels, from one foot of the bump to the other
  bumpWallGap: 3,      // pixels between the bump's rounded ends and the walls (looks only)
  bumpSpeed: 160,      // pixels per second the ball needs to roll over (on a level board)
  bumpKeep: 0.5,       // share of its speed the ball keeps going over the top
                       // (1 = no slowdown, lower = bumps bite harder)

  // --- Pitfalls: shallow pits that catch a slow ball ---
  // How many pits a straight hallway normally gets, by its length in cells:
  //            length:  0  1  2  3  4  5  6  7+
  pitsPerRun:          [0, 0, 0, 1, 1, 1, 2, 2],
  pitRadius: 11,       // pixels. The ball drops in when its centre crosses the edge
  pitOffset: 9,        // pixels a pit sits off the middle of its hallway, so it can be dodged
  pitPull: 650,        // how strongly a pit pulls the ball to its middle. It's strongest at the
                       // edge and fades to nothing in the middle. Full tilt pushes with about
                       // 450. At 600 pits barely catch anything, at 750 it's hard to get out,
                       // and much above 800 the ball can't be rocked out at all!
  pitFadeTime: 3,      // seconds a ball can be caught before the pull has faded to pitFadeTo.
  pitFadeTo: 0.6,      // Share of the pull that's left by then. At 0.6, simply holding full
                       // tilt gets the ball out, so nobody can stay stuck
  pitGrip: 9,         // how much a pit slows a ball that drops in (higher = catches faster balls)
  pitFriction: 0.5,    // slowdown once the ball is caught. Low, so rocking builds up like a swing

  // --- Wrecking Ball: the power-up ---
  // For a while the ball smashes pins without slowing down, and bumps and pitfalls are
  // weaker. Holes stay as they are. powerups.js decides where they go.
  //              maze size:  seconds it lasts, and how many there are
  powerUpTime:  { 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11 },
  powerUpTimePerStep: 0.5, // extra seconds for each cell it's away from the route, after the
  powerUpFreeSteps: 3,     // first 3. So going all the way down a long branch is worth it
  powerUpCount: { 4: 1, 5: 1, 6: 1, 7: 2, 8: 2, 9: 2, 10: 2 }, // (random mazes only: levels have theirs saved)
  powerUpsInRandomMazes: false, // still being tried out, in Levels 1 and 2 of each kind of maze
  powerUpsInNewShapes: false, // the same for random triangle and circle mazes (they're in their
                       // Levels 1 and 2, as in the square)
  powerUpAnyLayer: false, // (random mazes only) false = power-ups are on layer 2 and crack walls there, as in
                       // Level 1. true = they and their walls can each be on either layer, as in Level 2
  powerUpEase: 0.5,    // share of their strength that bumps and pitfalls keep (1 = no help)
  powerUpSpeed: 1.25,  // how much faster the ball picks up speed, so it feels heavier (1 = no change)
  // Picking up a power-up also cracks the walls that belong to it, and the wrecking ball can
  // break those. Until then they look like any other wall.
  crackWalls: { 4: 1, 5: 1, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2 }, // the most walls per power-up, by maze size
                       // (random mazes only: levels have theirs saved)
  crackWallKeep: 0.8,  // share of its speed the ball keeps when it breaks a wall
  crackFlyTime: [0.45, 0.9], // seconds the effect takes to reach a near wall, and the farthest one
  powerUpRadius: 13,   // pixels: size of the power-up
  powerUpPitRadius: 17, // pixels: the pitfall it sits in is bigger than the others
  powerUpPulse: [1, 3], // how often the glow pulses per second, at the start and at the end
  powerUpGlow: 0.85,   // how bright the glow gets (0 = no glow, 1 = very bright)

  maxTilt: 10,         // degrees: the most the board can tilt

  // Tilt modes (picked in the settings menu, see settings.js):
  //   'hold' = the board springs back toward level when you let go of the keys
  //   'tap'  = keys move the board's tilt, and it stays where you leave it.
  //            To level it, tilt the opposite way.
  // Shuffle can be switched on with either one. It mixes up the arrow keys. You can
  // learn them, but they're mixed up again when the ball changes layers, when you
  // restart, and in a new maze.
  tapTiltSpeed: 45,   // 'tap' mode: degrees per second the tilt changes while a key is held
  tapTiltResponsiveness: 14, // 'tap' mode's own spring. The tilt already ramps
                              // steadily, so it uses a quicker spring than 'hold'
                              // mode. That way both modes reach full tilt equally fast.

  // Tilt motion works like a spring, so it eases in and out smoothly.
  tiltResponsiveness: 6, // higher = board reacts faster (try 4 to 10)
  tiltDamping: 0.85,     // 1 = no overshoot, lower = slight sway past the target

  // Like a real hand-held toy, the board is never perfectly level.
  restTilt: 0.1,       // after you let go, the board keeps leaning the way you last
                       // tilted it, by this share of maxTilt (0.1 = 10% = 1 degree)
  wobbleAmount: 0.4,   // degrees: gentle random hand wobble (0 = off). Keep it
                       // below the rest lean, or it can cancel the lean out.
  wobbleSpeed: 1,      // how fast the wobble wanders

  gravity: 2600,       // how strongly tilt speeds up the ball
  rollingFriction: 0.12, // how quickly the ball slows down by itself (per second)
  bounce: 0.5,         // 0 = walls absorb hits, 1 = perfectly bouncy
  restingSpeed: 25,    // hits slower than this don't bounce, so a ball resting
                       // against a wall sits still instead of buzzing
  maxSpeed: 900,       // pixels per second: speed limit for the ball
  holePull: 1600,      // how strongly a hole's edge pulls the ball in
  substeps: 10,        // physics steps per frame (higher = more accurate)

  // --- Triangle mazes (see triangle.js) ---
  // Their rows are cellSize high, so hallways are as wide as in a square maze.
  triangle: {
    cornerGoalSizes: [5, 6, 9], // one layer: these have the goal in a bottom corner, the others in
                         // the middle. Multiples of 3 have no cell exactly in the middle.
                         // With two layers, it's a corner up to 9 (see TRIANGLE_LAYOUTS).
    // One layer: the biggest wrong turns can get a second way out, as a way to the goal that's
    // slower than the true one (see addLoops in triangle.js).
    maxLoops: { 9: 1, 10: 1, 11: 2 }, // the most loops, by size (sizes not listed get none)
    loopBranchMinCells: 10, // how big a wrong turn must be (0 = no loops)
    loopMinCells: 8,     // the fewest cells a loop goes around
    loopDetourCells: 6,  // how many cells slower than the true route it is, at least
  },

  // --- Colors ---
  frameColor: 'rgba(235, 240, 245, 0.55)',
  underColor: '#2a2e36', // seen around layer 2: the underside of layer 1
  layerColors: [
    { // Layer 1: red
      floor: '#d42f2b', floorDark: '#a81f1c',
      wall: '#ffd0cc', wallEdge: '#f39a94', wallShadow: 'rgba(60, 0, 0, 0.35)',
      bumpFoot: 'rgba(90, 8, 6, 0.45)', bumpSide: 'rgba(170, 30, 26, 0.9)',
      bumpTop: 'rgba(240, 95, 85, 1)', bumpLine: 'rgba(255, 170, 160, 0.6)',
      pitShade: '#4d0a09', pitLight: '#f07068', pitFloor: '#8a1715',
    },
    { // Layer 2: blue
      floor: '#2f6fcf', floorDark: '#1d4c9c',
      wall: '#d4e4ff', wallEdge: '#8fb2ea', wallShadow: 'rgba(0, 15, 50, 0.4)',
      bumpFoot: 'rgba(8, 25, 70, 0.45)', bumpSide: 'rgba(30, 80, 170, 0.9)',
      bumpTop: 'rgba(110, 160, 245, 1)', bumpLine: 'rgba(190, 215, 255, 0.6)',
      pitShade: '#0a1d45', pitLight: '#7fb0f5', pitFloor: '#1a4288',
    },
  ],
};

// -----------------------------------------------------------------------------
// Page elements
// -----------------------------------------------------------------------------
const titleScene = document.getElementById('title-scene');
const menuScene = document.getElementById('menu-scene');
const levelsScene = document.getElementById('levels-scene');
const instructionsScene = document.getElementById('instructions-scene');
const gameScene = document.getElementById('game-scene');
const levelGrid = document.getElementById('level-grid');
const randomBtn = document.getElementById('random-btn');
const levelsModeEl = document.getElementById('levels-mode');
const gameNameEl = document.getElementById('game-name');
const gameModeEl = document.getElementById('game-mode');
const newBtn = document.getElementById('new-btn');
const newHint = document.getElementById('new-hint');
const nextBtn = document.getElementById('next-btn');
const nextHint = document.getElementById('next-hint');
const resumeBtn = document.getElementById('resume-btn');
const levelsResumeBtn = document.getElementById('levels-resume-btn');
const playBtn = document.getElementById('play-btn');
const canvas = document.getElementById('board');
let ctx = canvas.getContext('2d'); // what everything is drawn on. instructions.js has its own
const stage = document.getElementById('stage');
const tiltBoard = document.getElementById('tilt-board');
const timerEl = document.getElementById('timer');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const winTimeEl = document.getElementById('win-time');
const winBestEl = document.getElementById('win-best');

// The board's width and height, in the game's own pixels. Set by buildBoard().
const boardSizeFor = (cells) => cells * CONFIG.cellSize + CONFIG.frameMargin * 2; // a square board
let boardW = boardSizeFor(Number(settings.mazeSize));
let boardH = boardW;
let boardShape = 'square'; // the shape of the maze being played

// Places the obstacles on every layer of a new maze, for a choice of the Obstacles setting.
function obstaclesFor(mazes, difficulty) {
  return mazes.map((m) => placeObstacles(m, CONFIG, obstacleAmountFor(m.size ** 2, difficulty),
    mazes.length === 1 ? 1 : CONFIG.twoLayerPitShare));
}

// The same for a triangle or circle maze. `hallways` comes from triangle.js or circle.js.
function shapeObstaclesFor(world, hallways, difficulty) {
  return world.mazes.map((m, i) => {
    const halls = hallways(m, i);
    return placeShapeObstacles(halls, shapeRouteInfo(world, i), CONFIG, obstacleAmountFor(halls.area, difficulty),
      world.mazes.length === 1 ? 1 : CONFIG.twoLayerPitShare);
  });
}

// The amounts for a layer with this much floor (in cells), so every shape counts as small or
// tiny when it's no bigger than a small or tiny square layer.
function obstacleAmountFor(area, difficulty) {
  const amounts = area <= CONFIG.smallLayerSize ** 2 ? CONFIG.smallLayerAmount : CONFIG.obstacleAmount;
  const amount = amounts[difficulty];
  if (difficulty !== 'normal' || area > CONFIG.tinyLayerSize ** 2) return amount;
  return { ...amount, min: { ...amount.min, pits: 1 } };
}

// Every level keeps its own best time, and so do random mazes (level = null). Each choice of
// settings does too, since they all play differently.
function bestKey(level) {
  return 'tiltMaze.best.layers.' + mazeName() +
    (settings.obstacles === 'normal' ? '' : '.' + settings.obstacles) +
    (settings.tiltMode === 'hold' ? '' : '.' + settings.tiltMode) +
    (settings.shuffle === 'on' ? '.shuffle' : '') +
    (level === null ? '' : '.level' + level);
}

// -----------------------------------------------------------------------------
// Game state
// -----------------------------------------------------------------------------
let scene = 'title';   // which screen is showing: 'title', 'instructions', 'menu' (settings), 'levels' or 'game'
let currentLevel = null; // the level being played, counted from 1 (null = a random maze)
let gameMazeKey = null; // the maze settings the current game was started with (null = no game yet)
let paused = null;     // set while a game waits behind another screen: { at, tiltMode, shuffle }
let layers = [];       // per layer: { size, origin, walls, bumps, colors }
let layer = 0;         // which layer the ball is on (0 = layer 1, 1 = layer 2)
let walls = [];        // current layer: rectangles the ball collides with (walls + pins)
let bumps = [];        // current layer: bump ridges, in pixels (see buildBumps)
let pits = [];         // current layer: pitfalls, in pixels (see applyPits)
let powerUps = [];     // { layer, x, y, time, walls, taken }: all of them, on both layers
let power = null;      // set while the ball is a wrecking ball: { left, total, age, pulse, spin }
let shards = [];       // bits of smashed pins and walls flying around: { x, y, vx, vy, size, left }
let sparks = [];       // flying from a power-up to the walls it cracks: { layer, wall, from, to, bend, t, time }
let waitingSparks = []; // in a hole or pad, until the ball gets to the layer their wall is on
let portals = [];      // { id, x, y }: a hole on layer 1 and a pad on layer 2, same spot (none with one layer)
let disarmed = null;   // id of the portal the ball just arrived on (ignored until it rolls off)
let teleport = null;   // set while the ball is moving between layers
let goalZone = null;   // the checkered finish area on layer 1, in pixels: { x, y, w, h } in a
                       // square maze, { corners } (a cell) in a triangle
let ball = { x: 0, y: 0, vx: 0, vy: 0, scale: 1 };
let startPos = { x: 0, y: 0 };

// tilt.x = rotation around the horizontal axis (positive = top edge dips, ball rolls up)
// tilt.y = rotation around the vertical axis   (positive = right edge dips, ball rolls right)
const tilt = { x: 0, y: 0 };
const tiltVelocity = { x: 0, y: 0 }; // degrees per second, for the spring motion
let lastTiltDir = { x: 0, y: 0 };     // direction of the last key(s) pressed, length 1

// 'tap' mode: the tilt the board holds when no key is pressed.
const heldTilt = { x: 0, y: 0 };

// Random starting points for the hand wobble, so each game wobbles differently.
const wobblePhase = Array.from({ length: 4 }, () => Math.random() * Math.PI * 2);
let wobbleTime = 0;

const keysDown = new Map(); // the arrow keys being held -> the way each one tilts the board

// Which way each arrow key really tilts. Only mixed up with shuffle on.
const keyDirections = { up: 'up', down: 'down', left: 'left', right: 'right' };

// phase: 'ready' (waiting for first key), 'playing', 'teleporting' (between layers), 'won'
let phase = 'ready';
let startTime = 0;
let elapsed = 0;
let renderScale = 1;

// Puts the game aside, so the instructions can use the same variables for their own board.
// Returns a function that puts everything back as it was.
// The How-To board is square, whatever shape the game is, so the shape is put aside too.
function setGameAside() {
  const saved = {
    layers, layer, walls, bumps, pits, powerUps, power, shards, sparks, waitingSparks, portals,
    disarmed, teleport, goalZone, ball, startPos, lastTiltDir, phase, boardShape,
  };
  const angles = [tilt, tiltVelocity, heldTilt].map((angle) => ({ ...angle }));
  boardShape = 'square';
  return () => {
    ({
      layers, layer, walls, bumps, pits, powerUps, power, shards, sparks, waitingSparks, portals,
      disarmed, teleport, goalZone, ball, startPos, lastTiltDir, phase, boardShape,
    } = saved);
    [tilt, tiltVelocity, heldTilt].forEach((angle, i) => Object.assign(angle, angles[i]));
    setupCanvas(); // in case the window was resized in the meantime
  };
}

// -----------------------------------------------------------------------------
// Setup
// -----------------------------------------------------------------------------
function setupCanvas() {
  // Draw at the size the board is shown on screen, at the screen's real pixel
  // density, so it stays sharp at any window size.
  // The biggest maze of each shape fills the space for the board, smaller ones take up less of it.
  const triangle = boardShape === 'triangle';
  const sizes = SHAPES[boardShape].sizes;
  const largest = sizes[sizes.length - 1];
  const largestW = triangle ? triangleBoardSize(largest).w
    : boardShape === 'circle' ? circleBoardSize(largest).w : boardSizeFor(largest);
  const share = Math.pow(boardW / largestW, 1 - CONFIG.smallBoardZoom);
  stage.style.setProperty('--board-share', share);
  stage.classList.toggle('circle', boardShape === 'circle');
  // A triangle is wider than it's high, so it can be wider than a square board. (The square's
  // size is set in style.css.)
  stage.classList.toggle('triangle', triangle);
  stage.style.width = triangle ? `calc(min(780px, 96vw, (100vh - 200px) * ${boardW / boardH}) * ${share})` : '';
  stage.style.height = triangle ? 'auto' : '';
  stage.style.aspectRatio = triangle ? boardW + ' / ' + boardH : '';

  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const shown = canvas.clientWidth || boardW;
  renderScale = dpr * (shown / boardW);
  canvas.width = Math.round(boardW * renderScale);
  canvas.height = Math.round(boardH * renderScale);
}
window.addEventListener('resize', setupCanvas);

// Top-left corner of a layer's maze, in board pixels. Smaller layers are centered.
function layerOrigin(size) {
  return CONFIG.frameMargin + (boardW - boardSizeFor(size)) / 2;
}

// Centre of a maze cell, in board pixels.
function cellCenter(origin, cell) {
  return {
    x: origin + (cell.c + 0.5) * CONFIG.cellSize,
    y: origin + (cell.r + 0.5) * CONFIG.cellSize,
  };
}

// Turn the maze's wall grid into rectangles. Neighbouring wall pieces on the
// same line are merged into one long rectangle (smoother to roll along).
// For a shaped maze (one made with a mask, see maze.js), walls with no maze
// cell on either side are skipped. So are the walls in `without` (see crackWall).
function buildWallRects(m, o, without = []) {
  const rects = [];
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  const cellIn = (r, c) => r >= 0 && c >= 0 && r < m.size && c < m.size && inShape(m, r, c);
  const left = (orient, line, cell) => !without.some((w) => w.orient === orient && w.line === line && w.cell === cell);
  const hWall = (line, c) => m.h[line][c] && left('h', line, c) && (cellIn(line - 1, c) || cellIn(line, c));
  const vWall = (r, line) => m.v[r][line] && left('v', line, r) && (cellIn(r, line - 1) || cellIn(r, line));

  // Horizontal walls
  for (let line = 0; line <= m.size; line++) {
    let c = 0;
    while (c < m.size) {
      if (!hWall(line, c)) { c++; continue; }
      const first = c;
      while (c < m.size && hWall(line, c)) c++;
      rects.push({ x: o + first * s - t / 2, y: o + line * s - t / 2, w: (c - first) * s + t, h: t });
    }
  }
  // Vertical walls
  for (let line = 0; line <= m.size; line++) {
    let r = 0;
    while (r < m.size) {
      if (!vWall(r, line)) { r++; continue; }
      const first = r;
      while (r < m.size && vWall(r, line)) r++;
      rects.push({ x: o + line * s - t / 2, y: o + first * s - t / 2, w: t, h: (r - first) * s + t });
    }
  }
  return rects;
}

// Pins are just extra wall pieces, so the ball treats them exactly like walls (unless it's
// a wrecking ball).
function buildPinRects(pins, o) {
  const s = CONFIG.cellSize;
  const pt = CONFIG.pinThickness;
  // Start slightly inside the wall so there's no gap, then stick out pinLength.
  const inset = CONFIG.wallThickness / 2 - 2;
  const reach = CONFIG.pinLength + 2;

  const rects = pins.map((p) => {
    const x = o + p.gx * s;
    const y = o + p.gy * s;
    if (p.dir === 'down') return { x: x - pt / 2, y: y + inset, w: pt, h: reach };
    if (p.dir === 'up') return { x: x - pt / 2, y: y - inset - reach, w: pt, h: reach };
    if (p.dir === 'right') return { x: x + inset, y: y - pt / 2, w: reach, h: pt };
    return { x: x - inset - reach, y: y - pt / 2, w: reach, h: pt }; // 'left'
  });
  return rects.map((rect) => ({ ...rect, pin: true, smashed: false }));
}

// Bumps in pixels: the ridge's top runs from (x1, y1) to (x2, y2), across the hallway
// from one wall to the other (see ridge).
function buildBumps(gridBumps, o) {
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  return gridBumps.map((b) => {
    const pos = o + b.line * s;
    const from = o + b.cell * s + t / 2;
    const to = o + (b.cell + 1) * s - t / 2;
    return b.orient === 'v' ? ridge(pos, from, pos, to) : ridge(from, pos, to, pos);
  });
}

// A bump's ridge, with the way along it (ux, uy), its length, and the way across it (nx, ny).
function ridge(x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  return { x1, y1, x2, y2, ux, uy, len, nx: -uy, ny: ux };
}

// The obstacles of a triangle or circle layer in pixels. They come in hallway widths, from
// `o`: the triangle's tip or the circle's middle (see placeShapeObstacles).
function buildShapeObstacles(obstacles, o) {
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  const px = (p) => ({ x: o.x + p.x * s, y: o.y + p.y * s });
  // A pin is a short line piece sticking out of the wall, as far as a square maze's pins.
  const half = CONFIG.pinThickness / 2;
  const inset = t / 2 - 2;
  const reach = CONFIG.pinLength + 2;
  const pins = obstacles.pins.map((p) => {
    const base = px(p);
    return {
      x1: base.x + p.nx * (inset + half), y1: base.y + p.ny * (inset + half),
      x2: base.x + p.nx * (inset + reach - half), y2: base.y + p.ny * (inset + reach - half),
      half, pin: true, smashed: false,
    };
  });
  // A bump stops at the walls on both sides. Its ends are on the middle of the walls, so they
  // move in by half a wall, measured straight out from the wall (the gap can be slanted).
  const bumps = obstacles.bumps.map(({ ends: [a, b] }) => {
    const p = px(a);
    const q = px(b);
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const u = { x: (q.x - p.x) / len, y: (q.y - p.y) / len };
    const inA = t / 2 / Math.abs(u.x * a.nx + u.y * a.ny);
    const inB = t / 2 / Math.abs(u.x * b.nx + u.y * b.ny);
    return ridge(p.x + u.x * inA, p.y + u.y * inA, q.x - u.x * inB, q.y - u.y * inB);
  });
  const pits = obstacles.pits.map((p) => ({ ...px(p), radius: CONFIG.pitRadius, ball: 'out' }));
  return { pins, bumps, pits };
}

// Pitfalls in pixels. Every power-up sits in one too, in the middle of its cell. If there
// already was a pitfall in that cell, it makes way.
function buildPits(gridPits, powerUpCells, o) {
  const free = gridPits.filter((p) => !powerUpCells.some((q) => q.r === p.r && q.c === p.c));
  return [
    ...free.map((p) => {
      const center = cellCenter(o, p);
      return { x: center.x + p.dx * CONFIG.pitOffset, y: center.y + p.dy * CONFIG.pitOffset, radius: CONFIG.pitRadius };
    }),
    ...powerUpCells.map((p) => ({ ...cellCenter(o, p), radius: CONFIG.powerUpPitRadius, golden: true })),
  ].map((p) => ({ ...p, ball: 'out' }));
}

// How long a power-up lasts. `detour` is how many extra steps it takes to fetch it, there and back.
function powerUpSeconds(size, detour) {
  return CONFIG.powerUpTime[size] + CONFIG.powerUpTimePerStep * Math.max(0, detour / 2 - CONFIG.powerUpFreeSteps);
}

// A random maze for the chosen settings.
function randomMaze() {
  const size = Number(settings.mazeSize);
  if (settings.shape === 'triangle') return randomTriangleMaze(size);
  if (settings.shape === 'circle') return randomCircleMaze(size);
  const world = settings.layerCount === '1' ? generateSingleLayer(size) : generateTwoLayers(size, CONFIG);
  world.obstacles = obstaclesFor(world.mazes, settings.obstacles);
  world.powerUps = CONFIG.powerUpsInRandomMazes ? placePowerUps(world, CONFIG) : [];
  return world;
}

// Gets a maze ready to play, from randomMaze() or readLevel() (in levels.js).
function buildBoard(world) {
  if (world.shape === 'triangle') { buildTriangleBoard(world); restart(); return; }
  if (world.shape === 'circle') { buildCircleBoard(world); restart(); return; }
  boardShape = 'square';
  boardW = boardH = boardSizeFor(world.mazes[0].size);
  setupCanvas();

  layers = world.mazes.map((m, i) => {
    const origin = layerOrigin(m.size);
    const obstacles = world.obstacles[i];
    const wholeWalls = buildWallRects(m, origin);
    const pins = buildPinRects(obstacles.pins, origin);
    return {
      size: m.size,
      maze: m,
      origin,
      wholeWalls,
      pins,
      cracked: [], // the walls that are cracked or broken (see crackWall)
      walls: wholeWalls.concat(pins),
      bumps: buildBumps(obstacles.bumps, origin),
      pits: buildPits(obstacles.pits, world.powerUps.filter((p) => p.layer === i), origin),
      colors: CONFIG.layerColors[i],
    };
  });

  // Portals are placed by layer 1 cell. Thanks to the lined-up grids, the
  // same pixel spot is also inside the right cell of layer 2.
  const o1 = layers[0].origin;
  portals = world.portals.map((p, id) => {
    const center = cellCenter(o1, p);
    return { id, x: center.x + p.dx * CONFIG.holeOffset, y: center.y + p.dy * CONFIG.holeOffset };
  });

  powerUps = world.powerUps.map((p) => ({
    layer: p.layer,
    ...cellCenter(layers[p.layer].origin, p),
    time: p.seconds || powerUpSeconds(world.mazes[0].size, detourTo(world, p)), // a level can set its own
    // The walls it cracks: { layer, orient, line, cell }. `via` is the hole or pad that leads to
    // a wall on the other layer, and `called` is true once a spark has got there.
    walls: p.walls.map((w) => ({ ...w, via: w.layer === p.layer ? null : portalsTo(world, p, w)[0], called: false })),
    taken: false,
  }));

  startPos = cellCenter(o1, world.start);
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  goalZone = { x: o1 + world.goal.c * s + t / 2, y: o1 + world.goal.r * s + t / 2, w: s - t, h: s - t };

  restart();
}

// -----------------------------------------------------------------------------
// Triangle mazes (triangle.js makes them). Their walls can be at any angle, so they're line
// pieces { x1, y1, x2, y2 } instead of rectangles.
// -----------------------------------------------------------------------------
const TRI_SIDE = CONFIG.cellSize * 2 / Math.sqrt(3); // how long the sides of a cell are

// Where the big triangle's tip is, and how big the board is, for a size. The frame sticks out
// twice as far past a corner as past a side, less the rounding.
function triangleBoardSize(size) {
  const m = CONFIG.frameMargin;
  const tip = { x: size * TRI_SIDE / 2 + m * 1.75, y: m * 1.5 };
  return { tip, w: tip.x * 2, h: tip.y + size * CONFIG.cellSize + m };
}

function randomTriangleMaze(size) {
  const T = CONFIG.triangle;
  let world;
  if (settings.layerCount === '2') {
    world = TRIANGLE.generateTriangleLayers(size);
  } else {
    const cornerGoal = T.cornerGoalSizes.includes(size);
    const loops = T.loopBranchMinCells > 0 && T.maxLoops[size] > 0
      ? { most: T.maxLoops[size], minBranch: T.loopBranchMinCells, minLoop: T.loopMinCells, minDetour: T.loopDetourCells }
      : null;
    const m = TRIANGLE.generateTriangleMaze(size, cornerGoal, loops);
    world = { mazes: [m], start: TRIANGLE.cellId(m.start.r, m.start.k), goal: TRIANGLE.cellId(m.goal.r, m.goal.k), portals: [] };
  }
  world.shape = 'triangle';
  addShapePowerUps(world, TRIANGLE);
  world.obstacles = shapeObstaclesFor(world, TRIANGLE.hallways, settings.obstacles);
  return world;
}

// The square maze size with about as much floor as layer 1 of a triangle or circle maze. It picks
// how long a power-up lasts, how many there are and how many walls each one cracks.
function equivalentSize(world, shape) {
  const area = shape.hallways(world.mazes[0], 0).area;
  return Math.max(4, Math.min(10, Math.round(Math.sqrt(area))));
}

// Power-ups go in before the obstacles, so that no obstacle lands in their cells.
function addShapePowerUps(world, shape) {
  world.powerSize = equivalentSize(world, shape);
  world.powerUps = CONFIG.powerUpsInNewShapes ? placeShapePowerUps(world, shape, world.powerSize, CONFIG) : [];
}

function buildTriangleBoard(world) {
  const size = world.mazes[0].size;
  const { tip, w, h } = triangleBoardSize(size);
  boardShape = 'triangle';
  boardW = w;
  boardH = h;
  setupCanvas();

  // Grid point (r, i) of layer 1 in pixels (see the top of triangle.js). Layer 2 is 3 rows
  // smaller and centered: its point (r, i) is layer 1's (r + 2, i + 1).
  const pointAt = ([r, i]) => ({ x: tip.x + (i - r / 2) * TRI_SIDE, y: tip.y + r * CONFIG.cellSize });
  layers = world.mazes.map((m, index) => {
    const pt = index === 0 ? pointAt : ([r, i]) => pointAt([r + 2, i + 1]);
    const toPixels = (list) => list.map(([from, to]) => {
      const a = pt(from);
      const b = pt(to);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
    const wholeWalls = toPixels(m.walls);
    const { pins, bumps, pits } = buildShapeObstacles(world.obstacles[index], tip);
    return {
      size: m.size, maze: m, pt, wholeWalls, pins, cracked: [], walls: wholeWalls.concat(pins),
      bumps, pits: pits.concat(powerUpPits(world, index, TRIANGLE, tip)), colors: CONFIG.layerColors[index],
      shape: TRIANGLE, unitOrigin: tip, toPixels,
    };
  });
  powerUps = buildShapePowerUps(world, TRIANGLE, tip);

  const cornersOfCell = (id) => { const { r, k } = TRIANGLE.cellAt(id); return TRIANGLE.cornersOf(r, k).map(pointAt); };
  const middleOf = (points) => ({ x: (points[0].x + points[1].x + points[2].x) / 3, y: (points[0].y + points[1].y + points[2].y) / 3 });
  startPos = middleOf(cornersOfCell(world.start));
  goalZone = { corners: cornersOfCell(world.goal) };

  // Each hole sits against the cell side it was given, as close as it can without touching the
  // wall. The ramp under it is in the very same spot.
  portals = world.portals.map((p, id) => {
    const corners = cornersOfCell(p.cell1);
    const middle = middleOf(corners);
    const a = corners[p.side];
    const b = corners[(p.side + 1) % 3];
    const toSide = { x: (a.x + b.x) / 2 - middle.x, y: (a.y + b.y) / 2 - middle.y };
    const away = Math.hypot(toSide.x, toSide.y); // from the middle of the cell to its sides
    const shift = Math.max(0, away - CONFIG.wallThickness / 2 - CONFIG.holeRadius);
    return { id, x: middle.x + toSide.x / away * shift, y: middle.y + toSide.y / away * shift };
  });
}

// Power-ups of a triangle or circle maze, in pixels. `o` is where the shape's units start (see
// buildShapeObstacles). Their walls are { layer, a, b }: the wall between cells a and b.
function shapeUnitToPixels(p, o) {
  return { x: o.x + p.x * CONFIG.cellSize, y: o.y + p.y * CONFIG.cellSize };
}
// A triangle cell is too small for the usual golden pit: there it's smaller, and so is the power-up.
function powerUpPitRadius(shape) {
  return shape === TRIANGLE
    ? Math.min(CONFIG.powerUpPitRadius, CONFIG.cellSize / 3 - CONFIG.wallThickness / 2)
    : CONFIG.powerUpPitRadius;
}
function buildShapePowerUps(world, shape, o) {
  return world.powerUps.map((p) => ({
    layer: p.layer,
    ...shapeUnitToPixels(shape.middleOf(world.mazes[p.layer], p.layer, p.id), o),
    radius: CONFIG.powerUpRadius * powerUpPitRadius(shape) / CONFIG.powerUpPitRadius,
    time: p.seconds || powerUpSeconds(world.powerSize, shapeDetourTo(world, p) * shape.stepLength), // a level can set its own
    // A wall on the other layer: `via` is the hole or ramp that leads there (see buildBoard).
    walls: p.walls.map((w) => ({ ...w, via: w.layer === p.layer ? null : shapePortalsTo(world, p, w)[0], called: false })),
    taken: false,
  }));
}
// The golden pits the power-ups sit in.
function powerUpPits(world, index, shape, o) {
  return world.powerUps.filter((p) => p.layer === index).map((p) => ({
    ...shapeUnitToPixels(shape.middleOf(world.mazes[index], index, p.id), o),
    radius: powerUpPitRadius(shape), golden: true, ball: 'out',
  }));
}

// The wall between two cells of a triangle or circle layer, in pixels.
function shapePiece(L, w) {
  const piece = L.shape.wallPiece(L.maze, w.layer, w.a, w.b);
  const o = L.unitOrigin;
  const s = CONFIG.cellSize;
  if (piece.arc) return { arc: true, cx: o.x, cy: o.y, r: piece.r * s, a1: piece.a1, a2: piece.a2 };
  return { x1: o.x + piece.x1 * s, y1: o.y + piece.y1 * s, x2: o.x + piece.x2 * s, y2: o.y + piece.y2 * s };
}

// A layer's triangle (layer 1 if not given), made bigger by `grow` pixels on every side, with
// rounded corners.
function trianglePath(grow, radius, L = layers[0]) {
  const n = L.size;
  const corners = [[0, 0], [n, n], [n, 0]].map(L.pt);
  const middle = { x: corners[0].x, y: (corners[0].y + 2 * corners[1].y) / 3 };
  const inner = middle.y - corners[0].y; // from the middle to a corner, twice as far as to a side
  const out = corners.map((p) => ({
    x: middle.x + (p.x - middle.x) * (1 + 2 * grow / inner),
    y: middle.y + (p.y - middle.y) * (1 + 2 * grow / inner),
  }));
  ctx.beginPath();
  ctx.moveTo((out[0].x + out[2].x) / 2, (out[0].y + out[2].y) / 2);
  out.forEach((p, i) => {
    const next = out[(i + 1) % 3];
    ctx.arcTo(p.x, p.y, next.x, next.y, radius);
  });
  ctx.closePath();
}

// The outline of a layer's maze (triangle or circle), along the middle of its outer wall, made
// bigger by `grow` pixels.
function layerPath(grow, L = layers[0]) {
  if (boardShape === 'circle') {
    ctx.beginPath();
    ctx.arc(L.center.x, L.center.y, L.radius + grow, 0, Math.PI * 2);
  } else {
    trianglePath(grow, grow, L);
  }
}

// The whole board, frame included.
function boardOutline() {
  if (boardShape === 'triangle') trianglePath(CONFIG.frameMargin, 24);
  else if (boardShape === 'circle') layerPath(CONFIG.frameMargin);
  else roundedRect(0, 0, boardW, boardH, 18);
}

// -----------------------------------------------------------------------------
// Circle mazes (circle.js makes them). Their walls are arcs { cx, cy, r, a1, a2, arc: true }
// around the middle, and spokes, which are line pieces like a triangle's walls.
// -----------------------------------------------------------------------------

// How big the board is for a size (cells across).
function circleBoardSize(size) {
  const w = size * CONFIG.cellSize + 2 * CONFIG.frameMargin;
  return { w, h: w };
}

function randomCircleMaze(size) {
  let world;
  if (settings.layerCount === '2') {
    world = CIRCLE.generateCircleLayers(size);
  } else {
    const m = CIRCLE.generateCircleMaze(size);
    world = { mazes: [m], start: m.start, goal: m.goal, portals: [] };
  }
  world.shape = 'circle';
  addShapePowerUps(world, CIRCLE);
  world.obstacles = shapeObstaclesFor(world, CIRCLE.hallways, settings.obstacles);
  return world;
}

function buildCircleBoard(world) {
  const grid = world.mazes[0].grid;
  const s = CONFIG.cellSize;
  boardShape = 'circle';
  boardW = boardH = circleBoardSize(world.mazes[0].size).w;
  setupCanvas();

  // Both layers have the same middle. Layer 2 is smaller, but its rings line up with layer 1's.
  const center = { x: boardW / 2, y: boardH / 2 };
  const at = (r, angle) => ({ x: center.x + r * s * Math.cos(angle), y: center.y + r * s * Math.sin(angle) });
  const toPixels = (list) => list.map((w) => {
    if (w.type === 'arc') return { arc: true, cx: center.x, cy: center.y, r: w.r * s, a1: w.a1, a2: w.a2 };
    const a = at(w.r1, w.angle);
    const b = at(w.r2, w.angle);
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  });
  layers = world.mazes.map((m, index) => {
    const wholeWalls = toPixels(m.walls);
    const { pins, bumps, pits } = buildShapeObstacles(world.obstacles[index], center);
    return {
      size: m.size, maze: m, center, radius: m.size / 2 * s, wholeWalls, pins, cracked: [],
      walls: wholeWalls.concat(pins), bumps, pits: pits.concat(powerUpPits(world, index, CIRCLE, center)),
      colors: CONFIG.layerColors[index], shape: CIRCLE, unitOrigin: center, toPixels,
    };
  });
  powerUps = buildShapePowerUps(world, CIRCLE, center);

  // The middle of a cell: how far out (in cells) and at what angle.
  const middleOf = (cell, g = grid) => {
    const { ring, k } = CIRCLE.cellAt(g, cell);
    const [a1, a2] = CIRCLE.anglesOf(g, ring, k);
    return { ring, r: CIRCLE.middleRadius(g, ring), angle: (a1 + a2) / 2, a1, a2 };
  };
  const middleOf2 = (cell) => middleOf(cell, world.mazes[1].grid); // a cell of layer 2
  const start = middleOf(world.start);
  startPos = at(start.r, start.angle);
  // The goal is the round middle (odd sizes), or a wedge of it (even sizes).
  const goal = middleOf(world.goal);
  goalZone = { circle: { x: center.x, y: center.y, r: CIRCLE.outerRadius(grid, 0) * s } };
  if (grid.even) Object.assign(goalZone.circle, { a1: goal.a1, a2: goal.a2 });

  // Each hole sits against the wall it was given (a ring wall or a spoke), as close as it can
  // without touching it. The ramp under it is in the very same spot. With even sizes, layer 2's
  // cells are turned half a cell, so a spoke of layer 2 can be right there: then it moves along
  // the wall, or further from it, to the nearest spot where the ball fits on both layers (or the
  // roomiest there is). Otherwise the hole's pull could hold the ball where it can't drop in.
  const room = CONFIG.ballRadius + CONFIG.wallThickness / 2; // the ball fits right on the spot
  const within = (angle, [a1, a2]) => ((angle - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) <= a2 - a1;
  const roomAt = (q) => Math.min(...layers.flatMap((L) => L.walls.map((w) => distanceToWall(w, q.x, q.y) - (w.half || CONFIG.wallThickness / 2))));
  portals = world.portals.map((p, id) => {
    const cell = middleOf(p.cell1);
    const below = world.mazes[1] ? middleOf2(p.cell2) : cell;
    const wall = CIRCLE.wallBetween(grid, p.cell1, p.side);
    const wallPx = wall.type === 'arc'
      ? { arc: true, cx: center.x, cy: center.y, r: wall.r * s, a1: wall.a1, a2: wall.a2 }
      : (({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({ x1, y1, x2, y2 }))(at(wall.r1, wall.angle), at(wall.r2, wall.angle));
    // Spots all over the part of the cell that's above the right cell of layer 2.
    const inner = cell.ring === 0 ? 0 : CIRCLE.outerRadius(grid, cell.ring - 1);
    const outer = CIRCLE.outerRadius(grid, cell.ring);
    const spots = [];
    for (let i = 0; i <= 12; i++) {
      const r = (inner + (outer - inner) * i / 12) * s;
      for (let j = 0; j <= 24; j++) {
        const angle = cell.a1 + (cell.a2 - cell.a1) * j / 24;
        if (r === 0 || !within(angle, [below.a1, below.a2])) continue;
        const q = { x: center.x + r * Math.cos(angle), y: center.y + r * Math.sin(angle) };
        spots.push({ ...q, room: roomAt(q), toWall: distanceToWall(wallPx, q.x, q.y) });
      }
    }
    const fits = spots.filter((q) => q.room >= room - 0.5);
    const best = fits.length
      ? fits.reduce((a, b) => (b.toWall < a.toWall ? b : a))
      : spots.reduce((a, b) => (b.room > a.room ? b : a));
    return { id, x: best.x, y: best.y };
  });
}

// How far a point is from the middle line of a wall piece (a line piece or an arc).
function distanceToWall(w, x, y) {
  if (w.arc) {
    const angle = Math.atan2(y - w.cy, x - w.cx);
    const along = ((angle - w.a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const ends = [w.a1, w.a2].map((a) => Math.hypot(x - w.cx - w.r * Math.cos(a), y - w.cy - w.r * Math.sin(a)));
    return along <= w.a2 - w.a1 ? Math.abs(Math.hypot(x - w.cx, y - w.cy) - w.r) : Math.min(...ends);
  }
  const wx = w.x2 - w.x1;
  const wy = w.y2 - w.y1;
  const t = Math.max(0, Math.min(1, ((x - w.x1) * wx + (y - w.y1) * wy) / (wx * wx + wy * wy)));
  return Math.hypot(x - w.x1 - t * wx, y - w.y1 - t * wy);
}

// The finish of a circle maze: the round middle (or a wedge of it, from a1 to a2), checkered
// like a dartboard.
function drawCircleGoal(g) {
  const wedge = g.a1 !== undefined;
  const from = wedge ? g.a1 : 0;
  const span = wedge ? g.a2 - g.a1 : Math.PI * 2;
  const wedges = wedge ? 3 : 8;
  const rings = wedge ? 3 : 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g.x, g.y);
  ctx.arc(g.x, g.y, g.r, from, from + span);
  ctx.closePath();
  ctx.clip();
  for (let i = rings; i > 0; i--) {
    for (let j = 0; j < wedges; j++) {
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.arc(g.x, g.y, g.r * i / rings, from + j * span / wedges, from + (j + 1) * span / wedges);
      ctx.closePath();
      ctx.fillStyle = (i + j) % 2 === 0 ? 'rgba(255, 255, 255, 0.92)' : '#17181c';
      ctx.fill();
    }
  }
  ctx.restore();
}

function setLayer(index) {
  layer = index;
  walls = layers[index].walls;
  bumps = layers[index].bumps;
  pits = layers[index].pits;
}

function restart() {
  resetKeyDirections(); // with shuffle on, restarting costs you the keys you've learned
  ball = { x: startPos.x, y: startPos.y, vx: 0, vy: 0, scale: 1 };
  phase = 'ready';
  elapsed = 0;
  disarmed = null;
  teleport = null;
  for (const L of layers) {
    for (const p of L.pits) p.ball = 'out';
    for (const w of L.pins) w.smashed = false; // restarting puts everything back
    L.cracked = [];
    L.walls = L.wholeWalls.concat(L.pins);
  }
  setLayer(0);
  for (const p of powerUps) {
    p.taken = false;
    for (const w of p.walls) w.called = false;
  }
  power = null;
  shards = [];
  sparks = [];
  waitingSparks = [];
  lastTiltDir = { x: 0, y: 0 };
  heldTilt.x = 0;
  heldTilt.y = 0;
  overlay.classList.add('hidden');
  updateTimerText();
}

// -----------------------------------------------------------------------------
// Scenes: the title screen, the settings menu, the level selection and the game. The
// instructions are in instructions.js
// -----------------------------------------------------------------------------
function showScene(name) {
  scene = name;
  titleScene.hidden = name !== 'title';
  menuScene.hidden = name !== 'menu';
  levelsScene.hidden = name !== 'levels';
  instructionsScene.hidden = name !== 'instructions';
  gameScene.hidden = name !== 'game';
  keysDown.clear();
}

// Starts a level (counted from 1), or a random maze (null), with a flat board.
function startGame(level) {
  paused = null;
  currentLevel = level;
  gameMazeKey = mazeSettingsKey();
  showScene('game'); // first, since the board only has a size on screen once its scene is showing
  tilt.x = tilt.y = 0;
  tiltVelocity.x = tiltVelocity.y = 0;
  updateGameTexts();
  buildBoard(level === null ? randomMaze() : readLevel(level));
}

// Is there a level after this one? (Not in a random maze, or on the last level.)
function hasNextLevel() {
  return currentLevel !== null && currentLevel < currentLevels().length;
}

// What comes after winning: the next level, or another random maze. After the last
// level, it's back to the level selection.
function playNext() {
  if (currentLevel === null) startGame(null);
  else if (hasNextLevel()) startGame(currentLevel + 1);
  else openLevels();
}

// The name of the maze being played, and the buttons that depend on it.
function updateGameTexts() {
  const random = currentLevel === null;
  gameNameEl.textContent = random ? 'Random maze' : 'Level ' + currentLevel;
  gameModeEl.textContent = settingsText();
  newBtn.hidden = newHint.hidden = !random;
  nextBtn.textContent = random ? 'New maze' : 'Next level';
  nextBtn.hidden = !random && !hasNextLevel();
  nextHint.textContent = 'Press Enter for ' +
    (random ? 'a new maze' : hasNextLevel() ? 'the next level' : 'the level selection');
}

// Leaving an unfinished game pauses it. Everything about it (ball, speed,
// tilt, layer) simply stays as it is, because frame() stops updating it.
function pauseGame() {
  if (scene === 'game' && phase !== 'won') {
    paused = { at: performance.now(), tiltMode: settings.tiltMode, shuffle: settings.shuffle };
  }
}

function openMenu() {
  pauseGame();
  showScene('menu');
  updateMenuButtons();
}

// "Play" / "New Game": the level selection, for the chosen settings. Each level shows
// its best time.
function openLevels() {
  pauseGame();
  showLevels();
  showScene('levels');
  updateMenuButtons();
  // For the keyboard: start at the first level that isn't finished. Not while a game is
  // paused, so a stray Enter can't throw that game away.
  if (!paused) (levelGrid.querySelector('.level:not(.cleared)') || levelGrid.firstChild || randomBtn).focus();
}

// Fills in the buttons for the chosen maze size and layers.
function showLevels() {
  levelsModeEl.textContent = settingsText(true);
  levelGrid.hidden = currentLevels().length === 0; // (every kind of maze has levels now)
  levelGrid.replaceChildren(...currentLevels().map((_, i) => {
    const best = loadBest(i + 1);
    const button = document.createElement('button');
    const number = document.createElement('span');
    const time = document.createElement('span');
    button.className = 'level' + (best === null ? '' : ' cleared');
    number.className = 'level-number';
    time.className = 'level-time';
    number.textContent = i + 1;
    time.textContent = best === null ? '--:--.-' : formatTime(best);
    button.setAttribute('aria-label', 'Level ' + (i + 1) + (best === null ? ', not finished yet' : ', best time ' + time.textContent));
    button.append(number, time);
    button.addEventListener('click', () => startGame(i + 1));
    return button;
  }));
}
document.getElementById('level-settings').addEventListener('change', showLevels);

// The arrow keys move around the level selection.
levelGrid.addEventListener('keydown', (e) => {
  const buttons = [...levelGrid.children];
  const perRow = getComputedStyle(levelGrid).gridTemplateColumns.split(' ').length;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -perRow, ArrowDown: perRow }[e.key];
  if (!step) return;
  e.preventDefault();
  const next = buttons[buttons.indexOf(document.activeElement) + step];
  if (next) next.focus();
});

// A paused game can be resumed as long as the maze settings still match it.
function canResume() {
  return paused !== null && mazeSettingsKey() === gameMazeKey;
}

function resumeGame() {
  if (!canResume()) return;
  startTime += performance.now() - paused.at; // time in the menu doesn't count

  // The board carries on from the tilt it was paused at. With HOLD, no
  // keys are held now, so updateTilt() eases it back as if they were just let go.
  // Only a change of tilt mode needs the new mode's own starting values:
  if (settings.tiltMode !== paused.tiltMode) {
    if (settings.tiltMode === 'tap') {
      heldTilt.x = tilt.x; // hold the board where it is
      heldTilt.y = tilt.y;
    } else {
      const len = Math.hypot(tilt.x, tilt.y); // ease back to a lean in this direction
      lastTiltDir = len > 0 ? { x: tilt.x / len, y: tilt.y / len } : { x: 0, y: 0 };
    }
  }
  // Switching between HOLD and TAP keeps the keys you've learned.
  if (settings.shuffle !== paused.shuffle) resetKeyDirections();

  paused = null;
  showScene('game');
  setupCanvas(); // the window may have been resized in the meantime
  updateGameTexts(); // the tilt mode may have changed, and each has its own best time
  updateTimerText();
}

// Resume Game only shows while a game is paused (in the settings menu and the level selection).
function updateMenuButtons() {
  for (const button of [resumeBtn, levelsResumeBtn]) {
    button.hidden = paused === null;
    button.disabled = !canResume();
  }
  playBtn.textContent = gameMazeKey === null ? 'Play' : 'New Game';
}
document.getElementById('settings').addEventListener('change', updateMenuButtons);
document.getElementById('level-settings').addEventListener('change', updateMenuButtons);

// -----------------------------------------------------------------------------
// Input
// -----------------------------------------------------------------------------
const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

// Sets up the keys for a new try, a new maze, another layer, or shuffle going on or off.
// A key that's being held keeps its direction until it's let go (see keysDown), so the
// board never changes its mind halfway through a tilt.
function resetKeyDirections() {
  const keys = Object.keys(keyDirections);
  const before = keys.map((key) => keyDirections[key]).join();
  for (const key of keys) keyDirections[key] = key;
  if (settings.shuffle === 'on') {
    // Keep mixing until no key does what it says, and it's not the same mix as before.
    do {
      const directions = shuffle(keys);
      keys.forEach((key, i) => { keyDirections[key] = directions[i]; });
    } while (keys.some((key) => keyDirections[key] === key) || keys.map((key) => keyDirections[key]).join() === before);
  }
}

// 1 if a key that tilts this way is held, otherwise 0.
function tiltPressed(direction) {
  return [...keysDown.values()].includes(direction) ? 1 : 0;
}

window.addEventListener('keydown', (e) => {
  // A focused button handles Enter and Space by itself.
  const onButton = e.target instanceof HTMLButtonElement;

  if (scene === 'instructions') {
    instructionsKey(e, onButton);
    return;
  }
  if (scene !== 'game') {
    // Other keys are left alone, so Tab and the arrows can change the settings.
    // With a game paused, Enter and Esc only ever resume it, so a stray key
    // press can't throw it away. That takes picking another level.
    if (e.repeat) {
      if (e.key === 'Enter') e.preventDefault(); // holding Enter shouldn't click through the screens
      return;
    }
    if (e.key === 'Escape') {
      if (canResume()) resumeGame();
      else if (scene === 'levels') openMenu();
    }
    if (e.key === 'Enter' && !onButton) {
      e.preventDefault();
      if (paused) resumeGame();
      else if (scene !== 'levels') openLevels();
    }
    return;
  }

  if (e.key === 'Escape') {
    if (!e.repeat) openMenu();
    return;
  }
  if (ARROWS[e.key]) {
    e.preventDefault(); // stop the page from scrolling
    const key = ARROWS[e.key];
    if (!keysDown.has(key)) keysDown.set(key, keyDirections[key]); // a held key repeats this event
    if (phase === 'ready') {
      phase = 'playing';
      startTime = performance.now();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'r') restart();
  if (k === 'l') openLevels();
  if (k === 'n' && currentLevel === null) startGame(null);
  if ((e.key === 'Enter' || e.key === ' ') && phase === 'won' && !onButton) {
    e.preventDefault();
    if (!e.repeat) playNext();
  }
});

window.addEventListener('keyup', (e) => {
  if (ARROWS[e.key]) keysDown.delete(ARROWS[e.key]);
});

// If the window loses focus, forget held keys so the board doesn't stay tilted.
window.addEventListener('blur', () => keysDown.clear());

function bindButton(id, action) {
  document.getElementById(id).addEventListener('click', (e) => {
    action();
    e.currentTarget.blur(); // so Space/Enter don't "click" it again
  });
}
bindButton('new-btn', () => startGame(null));
bindButton('random-btn', () => startGame(null));
bindButton('restart-btn', restart);
bindButton('next-btn', playNext);
bindButton('play-btn', openLevels);
bindButton('title-play-btn', openLevels);
bindButton('levels-btn', openLevels);
bindButton('win-levels-btn', openLevels);
bindButton('resume-btn', resumeGame);
bindButton('levels-resume-btn', resumeGame);
bindButton('settings-btn', openMenu);
bindButton('levels-settings-btn', openMenu);
bindButton('menu-btn', openMenu);

// -----------------------------------------------------------------------------
// Tilt
// -----------------------------------------------------------------------------
function updateTilt(dt) {
  let right = tiltPressed('right') - tiltPressed('left');
  let up = tiltPressed('up') - tiltPressed('down');
  // Up+Down or Left+Right cancel out on their own (1 - 1 = 0).

  // Before starting and after winning, the board sits flat.
  const handHeld = phase === 'playing' || phase === 'teleporting';
  if (!handHeld) { right = 0; up = 0; }

  let targetX = 0;
  let targetY = 0;
  const len = Math.hypot(right, up);
  if (settings.tiltMode === 'tap') {
    // While a key is held, the board travels in a straight line toward full
    // tilt in that direction (the same place 'hold' mode aims for). This way
    // any old tilt in another direction fades out as you turn. Letting go
    // leaves the board wherever it has got to.
    if (handHeld && len > 0) {
      const aimX = (up / len) * CONFIG.maxTilt;
      const aimY = (right / len) * CONFIG.maxTilt;
      const dx = aimX - heldTilt.x;
      const dy = aimY - heldTilt.y;
      const dist = Math.hypot(dx, dy);
      const step = CONFIG.tapTiltSpeed * dt;
      if (dist <= step) {
        heldTilt.x = aimX;
        heldTilt.y = aimY;
      } else {
        heldTilt.x += (dx / dist) * step;
        heldTilt.y += (dy / dist) * step;
      }
    }
    if (handHeld) {
      targetX = heldTilt.x;
      targetY = heldTilt.y;
    }
  } else if (len > 0) {
    // Diagonals: scale down so the total tilt never exceeds maxTilt.
    targetX = (up / len) * CONFIG.maxTilt;
    targetY = (right / len) * CONFIG.maxTilt;
    lastTiltDir = { x: up / len, y: right / len };
  } else if (handHeld) {
    // No keys: the board stays leaning slightly the way you last tilted it.
    const lean = CONFIG.restTilt * CONFIG.maxTilt;
    targetX = lastTiltDir.x * lean;
    targetY = lastTiltDir.y * lean;
  }

  if (handHeld) {
    // Hand wobble: two slow, overlapping waves per axis never quite repeat.
    wobbleTime += dt * CONFIG.wobbleSpeed;
    const w = CONFIG.wobbleAmount;
    targetX += w * (0.6 * Math.sin(wobbleTime * 1.3 + wobblePhase[0]) + 0.4 * Math.sin(wobbleTime * 3.1 + wobblePhase[1]));
    targetY += w * (0.6 * Math.sin(wobbleTime * 1.7 + wobblePhase[2]) + 0.4 * Math.sin(wobbleTime * 2.3 + wobblePhase[3]));
  }

  // Keep the target within the tilt limit.
  const targetLen = Math.hypot(targetX, targetY);
  if (targetLen > CONFIG.maxTilt) {
    targetX *= CONFIG.maxTilt / targetLen;
    targetY *= CONFIG.maxTilt / targetLen;
  }

  // Spring motion: the board accelerates toward the target and slows down as
  // it arrives, so it eases in and out instead of moving at a constant speed.
  const responsiveness = settings.tiltMode === 'tap' ? CONFIG.tapTiltResponsiveness : CONFIG.tiltResponsiveness;
  const stiffness = responsiveness * responsiveness;
  const damping = 2 * CONFIG.tiltDamping * responsiveness;
  for (const axis of ['x', 'y']) {
    const target = axis === 'x' ? targetX : targetY;
    const accel = stiffness * (target - tilt[axis]) - damping * tiltVelocity[axis];
    tiltVelocity[axis] += accel * dt;
    tilt[axis] += tiltVelocity[axis] * dt;
  }

  // Hard limit: never exceed maxTilt, even if the spring swings past.
  const tiltLen = Math.hypot(tilt.x, tilt.y);
  if (tiltLen > CONFIG.maxTilt) {
    tilt.x *= CONFIG.maxTilt / tiltLen;
    tilt.y *= CONFIG.maxTilt / tiltLen;
  }

  tiltBoard.style.transform = `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
}

// -----------------------------------------------------------------------------
// Ball physics
// -----------------------------------------------------------------------------
function updateBall(dt) {
  const toRad = Math.PI / 180;
  // Acceleration from gravity on a slope: g * sin(angle).
  const gravity = CONFIG.gravity * (power ? CONFIG.powerUpSpeed : 1);
  const ax = gravity * Math.sin(tilt.y * toRad);
  const ay = -gravity * Math.sin(tilt.x * toRad);

  const h = dt / CONFIG.substeps;
  const friction = Math.max(0, 1 - CONFIG.rollingFriction * h);
  updatePower(dt);

  for (let i = 0; i < CONFIG.substeps; i++) {
    ball.vx += ax * h;
    ball.vy += ay * h;

    // The rim of each hole/pad gently pulls the ball toward its centre.
    for (const p of portals) {
      if (p.id === disarmed) continue;
      const gx = p.x - ball.x;
      const gy = p.y - ball.y;
      const gd = Math.hypot(gx, gy);
      if (gd < CONFIG.holeRadius && gd > 0.001) {
        ball.vx += (gx / gd) * CONFIG.holePull * h;
        ball.vy += (gy / gd) * CONFIG.holePull * h;
      }
    }

    applyBumps(h);
    applyPits(h);

    ball.vx *= friction;
    ball.vy *= friction;

    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > CONFIG.maxSpeed) {
      ball.vx *= CONFIG.maxSpeed / speed;
      ball.vy *= CONFIG.maxSpeed / speed;
    }

    ball.x += ball.vx * h;
    ball.y += ball.vy * h;

    // Two passes so corners (touching two walls at once) resolve cleanly. A triangle's sharp
    // corners can take a few more: getting out of one wall pushes the ball into the other.
    const passes = boardShape !== 'square' && scene === 'game' ? 5 : 2;
    for (let pass = 0; pass < passes; pass++) if (!resolveCollisions() && pass > 0) break;

    for (const p of powerUps) {
      if (p.taken || p.layer !== layer) continue;
      if (Math.hypot(p.x - ball.x, p.y - ball.y) < CONFIG.powerUpRadius + CONFIG.ballRadius) {
        p.taken = true;
        startPower(p.time);
        sendSparks(p);
      }
    }

    // The portal we arrived on comes back into play once the ball rolls clear of it.
    if (disarmed !== null) {
      const p = portals[disarmed];
      if (Math.hypot(p.x - ball.x, p.y - ball.y) > CONFIG.holeRadius + CONFIG.ballRadius) disarmed = null;
    }

    // Close enough to a portal's centre? Through it goes.
    for (const p of portals) {
      if (p.id === disarmed) continue;
      if (Math.hypot(p.x - ball.x, p.y - ball.y) < CONFIG.holeRadius * 0.5) {
        startTeleport(p);
        return;
      }
    }

    // Ball centre inside the finish zone (on layer 1)? You win.
    if (layer === 0 && insideGoal(ball.x, ball.y)) {
      win();
      return;
    }
  }
}

function insideGoal(x, y) {
  const m = 4; // the ball has to be properly in, not just touching the edge
  if (goalZone.circle) { // the middle of a circle maze, or a wedge of it
    const g = goalZone.circle;
    const d = Math.hypot(x - g.x, y - g.y);
    if (d >= g.r - m) return false;
    if (g.a1 === undefined) return true;
    const along = ((Math.atan2(y - g.y, x - g.x) - g.a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    return along * d > m && (g.a2 - g.a1 - along) * d > m; // properly between its two sides
  }
  if (goalZone.corners) { // a triangle cell
    const c = goalZone.corners;
    return c.every((a, i) => {
      const b = c[(i + 1) % 3];
      return ((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)) / TRI_SIDE > m;
    });
  }
  return x > goalZone.x + m && x < goalZone.x + goalZone.w - m &&
         y > goalZone.y + m && y < goalZone.y + goalZone.h - m;
}

// The Wrecking Ball. Picking up another one while it lasts adds its time to what's left.
function startPower(seconds) {
  if (!power) power = { left: 0, total: 0, age: 0, pulse: 0, spin: 0 };
  power.left += seconds;
  power.total = power.left; // so the glow goes back to pulsing slowly
}

// Only runs while the ball is rolling, so the drop between layers doesn't use up time.
function updatePower(dt) {
  if (!power) return;
  power.left -= dt;
  power.age += dt;
  if (power.left <= 0) { power = null; return; }
  const [slow, fast] = CONFIG.powerUpPulse;
  power.pulse += dt * (fast + (slow - fast) * (power.left / power.total)); // counts the pulses
  power.spin += dt * (ball.vx + ball.vy) / 40; // the spikes turn as the ball rolls
}

// How much of their strength bumps and pitfalls have right now.
function obstacleStrength() {
  return power ? CONFIG.powerUpEase : 1;
}

// Smashes a pin or a cracked wall.
function smash(wall) {
  wall.smashed = true;
  throwShards(wall, wall.pin ? 7 : 22, 0.4);
  if (!wall.pin) {
    ball.vx *= CONFIG.crackWallKeep;
    ball.vy *= CONFIG.crackWallKeep;
  }
}

// Bits flying off a wall. `along` is how much they move along with the ball (0 = not at all).
function throwShards(wall, count, along) {
  if (wall.arc) { // an arc: along it, give or take half a wall
    for (let i = 0; i < count; i++) {
      const a = wall.a1 + Math.random() * (wall.a2 - wall.a1);
      const r = wall.r + (Math.random() - 0.5) * CONFIG.wallThickness;
      throwShards({ x: wall.cx + r * Math.cos(a), y: wall.cy + r * Math.sin(a), w: 0, h: 0 }, 1, along);
    }
    return;
  }
  const box = wall.x1 === undefined ? wall : { // a line piece: the box around it
    x: Math.min(wall.x1, wall.x2), y: Math.min(wall.y1, wall.y2),
    w: Math.abs(wall.x2 - wall.x1), h: Math.abs(wall.y2 - wall.y1),
  };
  for (let i = 0; i < count; i++) {
    shards.push({
      x: box.x + Math.random() * box.w,
      y: box.y + Math.random() * box.h,
      vx: ball.vx * along + (Math.random() - 0.5) * 160,
      vy: ball.vy * along + (Math.random() - 0.5) * 160,
      size: 2 + Math.random() * 2.5,
      left: 0.45, // seconds
    });
  }
}

// A power-up was picked up: a spark flies to each of its walls, and cracks it on impact.
// If the wall is on the other layer, the spark flies to the hole or pad that leads there. It
// makes that glow, and flies on to the wall once the ball is on that layer too.
function sendSparks(powerUp) {
  powerUp.walls.forEach((wall, i) => {
    const to = wall.via === null ? wallCenter(wall) : portals[wall.via];
    sendSpark(powerUp.layer, wall, powerUp, to, i % 2 === 0 ? 0.2 : -0.2); // they fly in a slight curve
  });
}

function sendSpark(index, wall, from, to, bend) {
  const far = Math.hypot(to.x - from.x, to.y - from.y) / Math.max(boardW, boardH);
  const [shortest, longest] = CONFIG.crackFlyTime;
  sparks.push({
    layer: index, wall, bend,
    from: { x: from.x, y: from.y },
    to: { x: to.x, y: to.y },
    t: 0,
    time: shortest + (longest - shortest) * Math.min(1, far),
  });
}

function wallCenter(wall) {
  if (boardShape !== 'square') {
    const w = shapePiece(layers[wall.layer], wall);
    if (!w.arc) return { x: (w.x1 + w.x2) / 2, y: (w.y1 + w.y2) / 2 };
    const a = (w.a1 + w.a2) / 2;
    return { x: w.cx + w.r * Math.cos(a), y: w.cy + w.r * Math.sin(a) };
  }
  const rect = crackedRect(wall, layers[wall.layer].origin);
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

// For two walls on the same layer.
function sameWall(a, b) {
  if (a.a !== undefined) return Math.min(a.a, a.b) === Math.min(b.a, b.b) && Math.max(a.a, a.b) === Math.max(b.a, b.b);
  return a.orient === b.orient && a.line === b.line && a.cell === b.cell;
}

// Does this hole or pad lead to a wall on the other layer that the ball can break right now?
function leadsToCrack(portal) {
  return power !== null && powerUps.some((p) => p.walls.some((w) =>
    w.called && w.via === portal.id && w.layer !== layer &&
    !layers[w.layer].cracked.some((piece) => piece.smashed && sameWall(piece, w))));
}

// The piece of wall between two grid points, in pixels.
function crackedRect({ orient, line, cell }, o) {
  const s = CONFIG.cellSize;
  const t = CONFIG.wallThickness;
  return orient === 'h'
    ? { x: o + cell * s - t / 2, y: o + line * s - t / 2, w: s + t, h: t }
    : { x: o + line * s - t / 2, y: o + cell * s - t / 2, w: t, h: s + t };
}

// Cuts a wall loose from the longer wall it's part of, so it can be broken by itself.
function crackWall(index, wall) {
  const L = layers[index];
  const already = L.cracked.find((w) => sameWall(w, wall));
  if (already) { already.flash = 1; return; }
  const square = boardShape === 'square';
  const piece = { ...wall, ...(square ? crackedRect(wall, L.origin) : shapePiece(L, wall)), cracked: true, smashed: false, flash: 1 };
  L.cracked.push(piece);
  if (square) {
    L.walls = buildWallRects(L.maze, L.origin, L.cracked).concat(L.cracked, L.pins);
  } else {
    // The long walls again, as if the cracked ones weren't there; they're added back by themselves.
    const open = new Set(L.maze.open);
    for (const w of L.cracked) open.add(Math.min(w.a, w.b) + '-' + Math.max(w.a, w.b));
    L.walls = L.toPixels(L.shape.wallsOf({ ...L.maze, open })).concat(L.cracked, L.pins);
  }
  if (index === layer) {
    walls = L.walls;
    throwShards(piece, 8, 0);
  }
}

function updateEffects(dt) {
  for (const s of sparks) {
    s.t += dt / s.time; // 0 = where it started, 1 = there
    if (s.t < 1) continue;
    if (s.layer === s.wall.layer) crackWall(s.layer, s.wall);
    else {
      s.wall.called = true;
      waitingSparks.push(s);
    }
  }
  sparks = sparks.filter((s) => s.t < 1);
  if (phase !== 'teleporting') { // once the ball is on the other layer: on to the wall
    for (const s of waitingSparks) {
      if (s.wall.layer === layer) sendSpark(layer, s.wall, s.to, wallCenter(s.wall), s.bend);
    }
    waitingSparks = waitingSparks.filter((s) => s.wall.layer !== layer);
  }
  for (const L of layers) for (const w of L.cracked) w.flash = Math.max(0, w.flash - dt / 0.5);

  for (const s of shards) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.left -= dt;
  }
  shards = shards.filter((s) => s.left > 0);
}

// Bumps: each side of the ridge is a short slope that pushes the ball back
// down, away from the top. A fast enough ball rolls over the top and down the
// other side; a slow one is turned back. The push is set so that exactly
// CONFIG.bumpSpeed is needed to get over on a level board.
//
// Going over the top also jolts the ball, so it keeps only part of its speed
// (CONFIG.bumpKeep). Without that, the far side gives back all the speed the
// near side took, and a fast ball would barely notice the bump.
function applyBumps(h) {
  const half = CONFIG.bumpWidth / 2;
  const push = (CONFIG.bumpSpeed * CONFIG.bumpSpeed) / CONFIG.bumpWidth * obstacleStrength();
  const keep = 1 - (1 - CONFIG.bumpKeep) * obstacleStrength();
  for (const b of bumps) {
    const { along, across } = onRidge(b);
    if (across < 0 || across > b.len) continue;
    if (Math.abs(along) >= half) { b.side = 0; continue; } // off the bump
    if (along === 0) continue;
    const side = Math.sign(along);
    const before = ball.vx * b.nx + ball.vy * b.ny; // the speed across the ridge
    let v = before;

    // Just came over the top (now on the other side than last step)? Lose some speed.
    if (b.side && side !== b.side) v *= keep;
    b.side = side;

    v += side * push * h;
    ball.vx += (v - before) * b.nx;
    ball.vy += (v - before) * b.ny;
  }
}

// Where the ball is compared to a bump's ridge: how far off it (`along` the way across it,
// as the ball crosses it) and how far along it from its start (`across` the hallway).
function onRidge(b) {
  const dx = ball.x - b.x1;
  const dy = ball.y - b.y1;
  return { along: dx * b.nx + dy * b.ny, across: dx * b.ux + dy * b.uy };
}

// Pitfalls: part hole, part bump. Like a hole, a pit pulls the ball toward its
// middle. Like a bump, it costs the ball speed: a fast ball rolls on through,
// slower and with its path bent, but a slow one is caught.
//
// Once the ball is caught, the pit stops taking its speed. Leaning on one tilt
// only holds it partway up the side, but tilting the other way makes it swing
// across and up, and after a swing or two it rolls out over the edge. The pull
// also fades the longer the ball is caught, so a badly timed rhythm (or a pit by
// a dead end, with only one way out) can't keep it stuck.
//
// Each pit tracks the ball: 'out', 'in' (just dropped in) or 'caught'.
function applyPits(h) {
  for (const p of pits) {
    const dx = ball.x - p.x;
    const dy = ball.y - p.y;
    if (Math.hypot(dx, dy) >= p.radius) { p.ball = 'out'; continue; }
    if (p.ball === 'out') { p.ball = 'in'; p.caughtTime = 0; }
    // Nearly stopped? Then it's caught.
    if (p.ball === 'in' && Math.hypot(ball.vx, ball.vy) < CONFIG.restingSpeed) p.ball = 'caught';

    if (p.ball === 'caught') p.caughtTime += h;
    const faded = Math.min(1, p.caughtTime / CONFIG.pitFadeTime); // 0 = full pull, 1 = fully faded
    const pull = obstacleStrength() * CONFIG.pitPull * (1 - faded * (1 - CONFIG.pitFadeTo)) / p.radius;
    ball.vx -= dx * pull * h;
    ball.vy -= dy * pull * h;

    const slow = Math.max(0, 1 - (p.ball === 'in' ? CONFIG.pitGrip * obstacleStrength() : CONFIG.pitFriction) * h);
    ball.vx *= slow;
    ball.vy *= slow;
  }
}

// How deep in a pit the ball is: 0 = not in one, 1 = at the bottom.
function pitDepthAtBall() {
  let depth = 0;
  for (const p of pits) {
    const d = Math.hypot(ball.x - p.x, ball.y - p.y) / p.radius;
    depth = Math.max(depth, 1 - d * d);
  }
  return depth;
}

// How far up a bump the ball is: 0 = on the floor, 1 = on top of the ridge.
function bumpHeightAtBall() {
  const half = CONFIG.bumpWidth / 2;
  let height = 0;
  for (const b of bumps) {
    const { along, across } = onRidge(b);
    if (across < 0 || across > b.len || Math.abs(along) >= half) continue;
    height = Math.max(height, 1 - Math.abs(along) / half);
  }
  return height;
}

// Push the ball out of any wall it overlaps, and bounce it off. A wall is a rectangle
// { x, y, w, h } (square mazes), or a line piece { x1, y1, x2, y2 } or an arc
// { cx, cy, r, a1, a2, arc: true } with everything within half a wall thickness of it (triangle
// and circle mazes).
function resolveCollisions() {
  let touched = false;
  for (const w of walls) {
    if (w.smashed) continue;
    let cx, cy, r;
    if (w.arc) {
      // Closest point on the arc: straight out from the middle if the ball is within the arc's
      // angles, otherwise the nearer end. The ends are round, like a line piece's.
      const angle = Math.atan2(ball.y - w.cy, ball.x - w.cx);
      const along = ((angle - w.a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      let a = angle;
      if (along > w.a2 - w.a1) {
        const toEnd = (end) => Math.hypot(ball.x - w.cx - w.r * Math.cos(end), ball.y - w.cy - w.r * Math.sin(end));
        a = toEnd(w.a1) < toEnd(w.a2) ? w.a1 : w.a2;
      }
      cx = w.cx + w.r * Math.cos(a);
      cy = w.cy + w.r * Math.sin(a);
      r = CONFIG.ballRadius + CONFIG.wallThickness / 2;
    } else if (w.x1 === undefined) {
      // Closest point on the wall rectangle to the ball's centre.
      cx = Math.max(w.x, Math.min(ball.x, w.x + w.w));
      cy = Math.max(w.y, Math.min(ball.y, w.y + w.h));
      r = CONFIG.ballRadius;
    } else {
      // Closest point on the line piece. Its round ends make corners smooth.
      const wx = w.x2 - w.x1;
      const wy = w.y2 - w.y1;
      const along = Math.max(0, Math.min(1, ((ball.x - w.x1) * wx + (ball.y - w.y1) * wy) / (wx * wx + wy * wy)));
      cx = w.x1 + along * wx;
      cy = w.y1 + along * wy;
      r = CONFIG.ballRadius + (w.half || CONFIG.wallThickness / 2); // pins are thinner than walls
    }
    let dx = ball.x - cx;
    let dy = ball.y - cy;
    const distSq = dx * dx + dy * dy;
    if (distSq >= r * r) continue; // not touching
    if (w.w === undefined && distSq === 0) continue; // not a rectangle: can't tell which way out
    if (power && (w.pin || w.cracked)) { smash(w); continue; } // straight through it

    let nx, ny, overlap;
    if (distSq > 0) {
      const dist = Math.sqrt(distSq);
      nx = dx / dist;
      ny = dy / dist;
      overlap = r - dist;
    } else {
      // Ball centre is inside the wall (rare): push out the shortest way.
      const left = ball.x - w.x, right = w.x + w.w - ball.x;
      const top = ball.y - w.y, bottom = w.y + w.h - ball.y;
      const min = Math.min(left, right, top, bottom);
      nx = min === left ? -1 : min === right ? 1 : 0;
      ny = min === top ? -1 : min === bottom ? 1 : 0;
      overlap = min + r;
    }

    ball.x += nx * overlap;
    ball.y += ny * overlap;
    touched = true;

    // Bounce: reverse (and shrink) the part of the velocity going into the wall.
    const into = ball.vx * nx + ball.vy * ny;
    if (into < 0) {
      const bounce = -into > CONFIG.restingSpeed ? CONFIG.bounce : 0;
      ball.vx -= (1 + bounce) * into * nx;
      ball.vy -= (1 + bounce) * into * ny;
    }
  }
  return touched; // whether the ball was pushed out of anything
}

// -----------------------------------------------------------------------------
// Moving between layers
// -----------------------------------------------------------------------------
// First half: the ball sinks into the portal while the board fades to dark.
// Then the layer switches, and the second half fades the new layer in with
// the ball sitting on the matching spot.
function startTeleport(portal) {
  phase = 'teleporting';
  teleport = { portal, from: { x: ball.x, y: ball.y }, t: 0, switched: false, fade: 0 };
  ball.vx = 0;
  ball.vy = 0;
}

function updateTeleport(dt) {
  const tp = teleport;
  tp.t += dt;
  const k = Math.min(1, tp.t / CONFIG.teleportTime);

  if (!tp.switched) {
    ball.x = tp.from.x + (tp.portal.x - tp.from.x) * k;
    ball.y = tp.from.y + (tp.portal.y - tp.from.y) * k;
    ball.scale = 1 - 0.5 * k;
    tp.fade = k;
    if (k >= 1) {
      setLayer(1 - layer);
      shards = [];
      resetKeyDirections(); // with shuffle on, the other layer comes with another mix
      ball.x = tp.portal.x;
      ball.y = tp.portal.y;
      disarmed = tp.portal.id; // don't bounce straight back
      tp.switched = true;
      tp.t = 0;
    }
  } else {
    ball.scale = 0.5 + 0.5 * k;
    tp.fade = 1 - k;
    if (k >= 1) {
      ball.scale = 1;
      teleport = null;
      phase = 'playing';
    }
  }
}

function win() {
  if (scene === 'instructions') return reachDemoGoal();
  phase = 'won';
  elapsed = performance.now() - startTime;
  ball.vx = 0;
  ball.vy = 0;
  const previousBest = loadBest(currentLevel);
  const isRecord = previousBest === null || elapsed < previousBest;
  if (isRecord) saveBest(currentLevel, elapsed);

  winTimeEl.textContent = formatTime(elapsed);
  winBestEl.textContent = isRecord
    ? (previousBest === null ? 'First clear!' : 'New best time!')
    : 'Best: ' + formatTime(previousBest);
  updateTimerText();
  overlay.classList.remove('hidden');
}

// -----------------------------------------------------------------------------
// Timer and best time (best time is saved in the browser)
// -----------------------------------------------------------------------------
function formatTime(ms) {
  const totalTenths = Math.floor(ms / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + tenths;
}

function loadBest(level) {
  try {
    const v = localStorage.getItem(bestKey(level));
    return v === null ? null : Number(v);
  } catch (e) { return null; }
}

function saveBest(level, ms) {
  try { localStorage.setItem(bestKey(level), String(ms)); } catch (e) { /* storage unavailable */ }
}

function updateTimerText() {
  if (phase === 'playing' || phase === 'teleporting') elapsed = performance.now() - startTime;
  timerEl.textContent = formatTime(elapsed);
  const best = loadBest(currentLevel);
  bestEl.textContent = best === null ? '--:--.-' : formatTime(best);
}

// -----------------------------------------------------------------------------
// Drawing
// -----------------------------------------------------------------------------
function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function draw() {
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.clearRect(0, 0, boardW, boardH);
  const L = layers[layer];

  drawFrameAndFloor(L);
  if (layer === 0) {
    drawStartMark();
    if (goalZone.corners) drawTriangleGoal(goalZone.corners);
    else if (goalZone.circle) drawCircleGoal(goalZone.circle);
    else drawGoalZone(goalZone);
    portals.forEach(drawHole);
  } else {
    portals.forEach(drawPad);
  }
  portals.filter(leadsToCrack).forEach(drawPortalGlow);
  drawPits(L);
  drawBumps(L);
  drawPowerUps();
  drawWalls(L);
  drawCracks(L);
  drawShards(L);

  // While moving between layers, the board fades to dark and back.
  if (teleport) {
    boardOutline();
    ctx.fillStyle = `rgba(10, 12, 16, ${0.85 * teleport.fade})`;
    ctx.fill();
  }

  drawBall();
  drawSparks();
  drawGlare();
}

function drawFrameAndFloor(L) {
  const c = L.colors;
  // Clear plastic frame
  boardOutline();
  ctx.fillStyle = CONFIG.frameColor;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (boardShape === 'circle') {
    if (L !== layers[0]) { // around layer 2: the dark underside of layer 1
      layerPath(CONFIG.wallThickness / 2, layers[0]);
      ctx.fillStyle = CONFIG.underColor;
      ctx.fill();
    }
    const { x, y } = L.center;
    const grad = ctx.createLinearGradient(x - L.radius, y - L.radius, x + L.radius, y + L.radius);
    grad.addColorStop(0, c.floor);
    grad.addColorStop(1, c.floorDark);
    layerPath(CONFIG.wallThickness / 2, L);
    ctx.fillStyle = grad;
    ctx.fill();
    return;
  }

  if (boardShape === 'triangle') {
    const half = CONFIG.wallThickness / 2;
    if (L !== layers[0]) { // around layer 2: the dark underside of layer 1
      trianglePath(half, half);
      ctx.fillStyle = CONFIG.underColor;
      ctx.fill();
    }
    const top = L.pt([0, 0]);
    const bottom = L.pt([L.size, L.size]);
    const grad = ctx.createLinearGradient(top.x - 60, top.y, bottom.x - 60, bottom.y);
    grad.addColorStop(0, c.floor);
    grad.addColorStop(1, c.floorDark);
    trianglePath(half, half, L);
    ctx.fillStyle = grad;
    ctx.fill();
    return;
  }

  // On layer 2, the area around the smaller maze is the dark underside of layer 1.
  if (L !== layers[0]) {
    const o = CONFIG.frameMargin - CONFIG.wallThickness / 2;
    const size = boardW - 2 * o;
    roundedRect(o, o, size, size, 6);
    ctx.fillStyle = CONFIG.underColor;
    ctx.fill();
  }

  // Coloured floor of the maze
  const o = L.origin - CONFIG.wallThickness / 2;
  const size = L.size * CONFIG.cellSize + CONFIG.wallThickness;
  const grad = ctx.createLinearGradient(o, o, o + size, o + size);
  grad.addColorStop(0, c.floor);
  grad.addColorStop(1, c.floorDark);
  roundedRect(o, o, size, size, 6);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawStartMark() {
  ctx.beginPath();
  ctx.arc(startPos.x, startPos.y, CONFIG.ballRadius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
}

// The finish: a checkered patch filling the goal cell's hallway.
function drawGoalZone(g) {
  const n = 5; // checks per side
  const sq = g.w / n;
  roundedRect(g.x, g.y, g.w, g.h, 3);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(20,20,24,0.88)';
      ctx.fillRect(g.x + i * sq, g.y + j * sq, sq, sq);
    }
  }
  ctx.restore();
  roundedRect(g.x, g.y, g.w, g.h, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Layer 1: a dark hole you can fall through.
function drawHole(p) {
  const r = CONFIG.holeRadius;
  const grad = ctx.createRadialGradient(p.x - 3, p.y - 3, 1, p.x, p.y, r);
  grad.addColorStop(0, '#000');
  grad.addColorStop(0.75, '#1a0505');
  grad.addColorStop(1, '#5a1210');
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Layer 2: a glowing pad that lifts the ball back up to layer 1.
function drawPad(p) {
  const r = CONFIG.holeRadius;
  const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.6, 'rgba(170, 215, 255, 0.85)');
  grad.addColorStop(1, 'rgba(90, 150, 230, 0.6)');
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Up arrow
  ctx.beginPath();
  ctx.moveTo(p.x - 4, p.y + 2);
  ctx.lineTo(p.x, p.y - 3);
  ctx.lineTo(p.x + 4, p.y + 2);
  ctx.strokeStyle = 'rgba(20, 60, 140, 0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// A golden ring and glow around a hole or pad that leads to a cracked wall. It pulses along
// with the ball.
function drawPortalGlow(p) {
  const pulse = 0.5 - 0.5 * Math.cos(power.pulse * Math.PI * 2);
  const r = CONFIG.holeRadius;
  const outer = r * (2.3 + 0.5 * pulse);
  const grad = ctx.createRadialGradient(p.x, p.y, r, p.x, p.y, outer);
  grad.addColorStop(0, `rgba(255, 215, 110, ${0.6 + 0.4 * pulse})`);
  grad.addColorStop(1, 'rgba(255, 205, 90, 0)');
  ctx.beginPath();
  ctx.arc(p.x, p.y, outer, 0, Math.PI * 2);
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2, true); // leaves the hole or pad itself clear
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
}

// Pitfalls are drawn as a dent in the floor: the light comes from the top left, so
// the near edge is in shadow and the far edge is lit. The visible bottom keeps
// them from looking like the black holes of a two-layer maze.
function drawPits(L) {
  const c = L.colors;
  for (const p of L.pits) {
    const r = p.radius;
    const d = r * 0.7;
    const grad = ctx.createLinearGradient(p.x - d, p.y - d, p.x + d, p.y + d);
    grad.addColorStop(0, c.pitShade);
    grad.addColorStop(0.5, c.pitFloor);
    grad.addColorStop(1, c.pitLight);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = c.pitFloor;
    ctx.fill();
    if (p.golden) { // the ones with a power-up
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

// Bumps are drawn in the floor's own color, shaded like a hump: shadowed at the
// feet and lit along the top. That reads as part of the floor, not a wall.
function drawBumps(L) {
  const c = L.colors;
  const half = CONFIG.bumpWidth / 2;
  const gap = CONFIG.bumpWallGap;
  for (const b of L.bumps) {
    // A capsule shape: rounded ends that stop just short of the walls.
    // (The gap is only visual: the ball is far too big to slip through it.)
    // Drawn turned so the ridge runs along x, from 0 to its length.
    ctx.save();
    ctx.translate(b.x1, b.y1);
    ctx.rotate(Math.atan2(b.uy, b.ux));
    const from = gap;
    const to = b.len - gap;

    const grad = ctx.createLinearGradient(0, -half, 0, half);
    grad.addColorStop(0, c.bumpFoot);    // shadow at the foot
    grad.addColorStop(0.25, c.bumpSide);
    grad.addColorStop(0.5, c.bumpTop);   // lit top
    grad.addColorStop(0.75, c.bumpSide);
    grad.addColorStop(1, c.bumpFoot);    // shadow at the foot
    roundedRect(from, -half, to - from, CONFIG.bumpWidth, half);
    ctx.fillStyle = grad;
    ctx.fill();

    // A soft highlight along the top of the ridge
    ctx.beginPath();
    ctx.moveTo(from + half, 0);
    ctx.lineTo(to - half, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = c.bumpLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.lineCap = 'butt'; // back to the default for everything drawn after
    ctx.restore();
  }
}

function drawWalls(L) {
  const c = L.colors;
  if (boardShape !== 'square') {
    drawLineWalls(L);
    return;
  }
  // Soft shadow under the raised walls
  ctx.fillStyle = c.wallShadow;
  const standing = L.walls.filter((w) => !w.smashed);
  for (const w of standing) {
    roundedRect(w.x + 2, w.y + 3, w.w, w.h, 3);
    ctx.fill();
  }
  // The walls themselves
  for (const w of standing) {
    roundedRect(w.x, w.y, w.w, w.h, 3);
    ctx.fillStyle = c.wall;
    ctx.fill();
    ctx.strokeStyle = c.wallEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

// Walls that are line pieces or arcs (triangle and circle mazes): a soft shadow, then the
// edges, then the walls themselves on top, so there are no lines where they meet.
function drawLineWalls(L) {
  const c = L.colors;
  const standing = L.walls.filter((w) => !w.smashed);
  // Pins are thinner, so they're drawn on their own, with the same look.
  const strokeWalls = (color, width) => {
    strokeList(standing.filter((w) => !w.pin), color, width);
    strokeList(standing.filter((w) => w.pin), color, width - CONFIG.wallThickness + CONFIG.pinThickness);
  };
  const strokeList = (list, color, width) => {
    ctx.beginPath();
    for (const w of list) {
      if (w.arc) {
        ctx.moveTo(w.cx + w.r * Math.cos(w.a1), w.cy + w.r * Math.sin(w.a1));
        ctx.arc(w.cx, w.cy, w.r, w.a1, w.a2);
      } else {
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ctx.lineCap = 'round';
  ctx.save();
  ctx.translate(2, 3);
  layerPath(0, L); // keeps the shadow off the frame
  ctx.clip();
  strokeWalls(c.wallShadow, CONFIG.wallThickness);
  ctx.restore();
  strokeWalls(c.wallEdge, CONFIG.wallThickness);
  strokeWalls(c.wall, CONFIG.wallThickness - 2);
  ctx.lineCap = 'butt';
}

// The finish of a triangle maze: the goal cell filled with black and white diamonds. Their
// sides are parallel to the two slanted sides of the cell.
const GOAL_CHECKS = 6; // diamonds along each slanted side

function drawTriangleGoal(corners) {
  // The tip is the corner across from the cell's flat side. It can point up or down.
  const tip = corners.find((p) => corners.filter((q) => Math.abs(q.y - p.y) < 1).length === 1);
  const [left, right] = corners.filter((p) => p !== tip);
  const n = GOAL_CHECKS;
  const at = (i, j) => [ // i steps from the tip along one side, j along the other
    tip.x + ((left.x - tip.x) * i + (right.x - tip.x) * j) / n,
    tip.y + ((left.y - tip.y) * i + (right.y - tip.y) * j) / n,
  ];
  const path = (...points) => {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    ctx.closePath();
  };
  ctx.save();
  path(at(0, 0), at(n, 0), at(0, n));
  ctx.clip(); // the last row is cut in half by the flat side
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.fillStyle = '#17181c';
  for (let i = 0; i < n; i++) {
    for (let j = 0; i + j < n; j++) {
      if ((i + j) % 2 === 0) continue;
      path(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
      ctx.fill();
    }
  }
  ctx.restore();
}

// Cracked walls: a jagged crack with side branches, and a golden outline while the ball can
// break them. They flash when the spark hits.
function drawCracks(L) {
  for (const w of L.cracked) {
    if (w.smashed) continue;
    const half = CONFIG.wallThickness / 2;
    // A point on the wall: `a` along it (0 to 1), `b` across it (-1 to 1).
    let at;
    if (w.arc) {
      at = (a, b) => {
        const angle = w.a1 + a * (w.a2 - w.a1);
        return [w.cx + (w.r + b * half) * Math.cos(angle), w.cy + (w.r + b * half) * Math.sin(angle)];
      };
    } else if (w.x1 !== undefined) {
      const length = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
      const nx = -(w.y2 - w.y1) / length;
      const ny = (w.x2 - w.x1) / length;
      at = (a, b) => [w.x1 + a * (w.x2 - w.x1) + b * half * nx, w.y1 + a * (w.y2 - w.y1) + b * half * ny];
    } else {
      const across = w.orient === 'h';
      const length = across ? w.w : w.h;
      at = (a, b) => (across
        ? [w.x + a * length, w.y + half + b * half]
        : [w.x + half + b * half, w.y + a * length]);
    }

    if (power || w.flash > 0) {
      const fill = `rgba(255, 215, 110, ${0.35 + 0.6 * w.flash})`;
      if (w.x === undefined) { // a line piece or an arc: a golden edge, then the glowing inside
        ctx.beginPath();
        if (w.arc) ctx.arc(w.cx, w.cy, w.r, w.a1, w.a2);
        else { ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); }
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ffb52e';
        ctx.lineWidth = CONFIG.wallThickness + 2;
        ctx.stroke();
        ctx.strokeStyle = L.colors.wall;
        ctx.lineWidth = CONFIG.wallThickness - 2;
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.stroke();
      } else {
        roundedRect(w.x, w.y, w.w, w.h, 3);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#ffb52e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(...at(0.1, -0.3));
    for (const [a, b] of [[0.2, 0.5], [0.32, -0.5], [0.43, 0.4], [0.52, -0.6], [0.63, 0.5], [0.75, -0.4], [0.9, 0.3]]) ctx.lineTo(...at(a, b));
    for (const [a, b, c, d] of [[0.2, 0.5, 0.16, 1], [0.32, -0.5, 0.36, -1], [0.43, 0.4, 0.47, 1], [0.52, -0.6, 0.48, -1], [0.63, 0.5, 0.59, 1], [0.75, -0.4, 0.8, -1]]) {
      ctx.moveTo(...at(a, b));
      ctx.lineTo(...at(c, d));
    }
    ctx.strokeStyle = L.colors.pitShade;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

// The sparks on their way to a wall, or to a hole or pad, each with a tail.
function drawSparks() {
  for (const s of sparks) {
    if (s.layer !== layer) continue;
    for (let i = 14; i >= 0; i--) {
      const k = s.t - i * 0.02;
      if (k < 0) continue;
      const t = k * k * (3 - 2 * k); // starts and ends gently
      const side = s.bend * 4 * t * (1 - t);
      const x = s.from.x + (s.to.x - s.from.x) * t - (s.to.y - s.from.y) * side;
      const y = s.from.y + (s.to.y - s.from.y) * t + (s.to.x - s.from.x) * side;
      drawGlow(x, y, i === 0 ? 16 : 9 * (1 - i / 16), i === 0 ? 1 : 0.6 * (1 - i / 15));
    }
  }
}

function drawShards(L) {
  for (const s of shards) {
    ctx.fillStyle = s.color || L.colors.wall; // confetti has its own colors (see instructions.js)
    ctx.globalAlpha = Math.min(1, s.left / 0.25); // fade out
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

// A power-up: a spiked ball in a golden pit (see drawPits), with a steady glow around it.
function drawPowerUps() {
  for (const p of powerUps) {
    if (p.taken || p.layer !== layer) continue;
    const radius = p.radius || CONFIG.powerUpRadius; // smaller in a triangle maze
    drawGlow(p.x, p.y, radius / CONFIG.powerUpRadius * CONFIG.powerUpPitRadius * 1.5, CONFIG.powerUpGlow * 0.7);
    drawSpikedBall(p.x, p.y, radius, 0, 1);
  }
}

function drawGlow(x, y, r, strength) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(255, 225, 120, ${strength})`);
  grad.addColorStop(0.5, `rgba(255, 205, 90, ${strength * 0.75})`);
  grad.addColorStop(1, 'rgba(255, 205, 90, 0)');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

// A dark iron ball with bright-tipped steel spikes. `r` is the size up to the tips, and
// `grown` goes from 0 (no spikes) to 1 (full length).
function drawSpikedBall(x, y, r, angle, grown) {
  const body = r * (1 - 0.36 * grown);
  const spikes = 8;
  const half = Math.PI / spikes * 0.8; // half the width of a spike at its foot
  ctx.beginPath();
  for (let i = 0; i < spikes; i++) {
    const a = angle + (i / spikes) * Math.PI * 2;
    ctx.moveTo(x + Math.cos(a - half) * body * 0.95, y + Math.sin(a - half) * body * 0.95);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a + half) * body * 0.95, y + Math.sin(a + half) * body * 0.95);
  }
  const tips = ctx.createRadialGradient(x, y, body * 0.9, x, y, r);
  tips.addColorStop(0, '#2b2e35');
  tips.addColorStop(0.55, '#8d939d');
  tips.addColorStop(1, '#fff0cc');
  ctx.fillStyle = tips;
  ctx.fill();

  const grad = ctx.createRadialGradient(x - body * 0.4, y - body * 0.4, body * 0.1, x, y, body);
  grad.addColorStop(0, '#c3c7ce');
  grad.addColorStop(0.35, '#6c717a');
  grad.addColorStop(1, '#22252b');
  ctx.beginPath();
  ctx.arc(x, y, body, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawBall() {
  // On a bump the ball rises: it looks a touch bigger and its shadow falls further away.
  // In a pit it's the other way around.
  const lift = bumpHeightAtBall() - pitDepthAtBall();
  const r = CONFIG.ballRadius * ball.scale * (1 + 0.12 * lift);

  if (!teleport) {
    drawBallShadow(ball.x + 3 * lift, ball.y + 3 * lift, r);
  }

  if (power) {
    const grown = Math.min(1, power.age / 0.2, power.left / 0.3); // out at the start, in at the end
    drawSpikedBall(ball.x, ball.y, r * (1 + 0.42 * grown), power.spin, grown);
    // The glow covers the whole ball, so it goes from dark iron to golden and back. It
    // pulses faster and faster as the time runs out.
    const pulse = 0.5 - 0.5 * Math.cos(power.pulse * Math.PI * 2); // 0 to 1 and back
    drawGlow(ball.x, ball.y, r * 2.4, CONFIG.powerUpGlow * (0.08 + 0.92 * pulse));
    return;
  }

  drawSteelBall(ball.x, ball.y, r);
}

function drawBallShadow(x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 4, r, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
}

// Shiny steel
function drawSteelBall(x, y, r) {
  const grad = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, '#d5d9de');
  grad.addColorStop(0.8, '#7d848c');
  grad.addColorStop(1, '#4a4f55');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

// A light reflection across the clear plastic cover. It shifts a little with
// the tilt, which helps sell the 3D effect.
function drawGlare() {
  const shiftX = tilt.y * 8;
  const shiftY = -tilt.x * 8;
  const grad = boardShape === 'triangle'
    ? ctx.createLinearGradient(boardW * 0.2 + shiftX, boardH * 0.15 + shiftY, boardW * 0.65 + shiftX, boardH * 0.6 + shiftY)
    : ctx.createLinearGradient(shiftX, shiftY, boardW * 0.6 + shiftX, boardH * 0.6 + shiftY);
  grad.addColorStop(0, 'rgba(255,255,255,0.22)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.05)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0)');
  boardOutline();
  ctx.fillStyle = grad;
  ctx.fill();
}

// -----------------------------------------------------------------------------
// Main loop: runs about 60 times per second.
// -----------------------------------------------------------------------------
let lastFrame = performance.now();

function frame(now) {
  // Cap the time step so switching tabs doesn't teleport the ball.
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  requestAnimationFrame(frame);
  if (scene === 'instructions') updateInstructions(dt); // the ball works there too
  if (scene !== 'game') return; // nothing moves behind the title screen or menu

  updateTilt(dt);
  // The ball waits at the start until your first key press.
  if (phase === 'playing') updateBall(dt);
  else if (phase === 'teleporting') updateTeleport(dt);
  updateEffects(dt);

  if (phase === 'playing' || phase === 'teleporting') updateTimerText();
  draw();
}

showScene('title');
requestAnimationFrame(frame);
