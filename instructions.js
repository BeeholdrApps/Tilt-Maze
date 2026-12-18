// =============================================================================
// instructions.js — the How-To screen: a short explanation of everything in the
// game, with a picture. The pictures work: the ball rolls around the whole screen, and
// everything does what it does in the maze.
//
// The screen is a board of its own. openInstructions() fills in the same variables as a
// maze does (walls, bumps, ball and so on, see "Game state" in game.js), so the game's own
// physics and drawing do the rest. A paused game is put aside, and back when you leave.
// =============================================================================
'use strict';

// The size of a picture in the game's own pixels: as high as a hallway with its walls. On
// screen it's as big as style.css makes it, and the rest of the board has the same scale.
const PICTURE = { w: 84, h: 56 };
const MIDDLE = { x: PICTURE.w / 2, y: PICTURE.h / 2 };
const HALLWAY = [
  { x: 0, y: 0, w: PICTURE.w, h: CONFIG.wallThickness },
  { x: 0, y: PICTURE.h - CONFIG.wallThickness, w: PICTURE.w, h: CONFIG.wallThickness },
];
const DEMO_POWER_TIME = 10;  // seconds the Wrecking Ball lasts here
const DEMO_GOAL_TIME = 1.5;  // seconds before the ball goes back to its start from the goal
const DEMO_GOAL_PULL = 14;   // how quickly the goal pulls the ball to its middle
const CONFETTI_TIME = [0.8, 1.3]; // seconds a piece of confetti lasts, at least and at most
const CONFETTI_COLORS = ['#ff6b6b', '#ff9f1c', '#ffe14d', '#4ade5a', '#38c6ff', '#5b7cff', '#d07bff'];

// There's much more open space here than in a maze, so the ball is easier to control.
const DEMO_SPEED = 0.85;     // how fast the ball moves, compared with a maze (1 = the same). Everything
                             // it meets slows down with it, so bumps and pitfalls work the same
const DEMO_DRAG = 0.8;       // extra slowdown on open floor, so it can't build up too much speed (0 = none)

// What's in each picture is measured from its own top-left corner.
const INSTRUCTIONS = [
  {
    name: 'Ball',
    text: 'Tilt the board with <kbd>&larr;</kbd><kbd>&uarr;</kbd><kbd>&darr;</kbd><kbd>&rarr;</kbd> to roll it. Press two for diagonals.',
    start: MIDDLE,
  },
  {
    name: 'Goal',
    text: 'Get the ball here as fast as you can. It\'s always on the red layer.',
    goal: { x: MIDDLE.x - 20, y: MIDDLE.y - 20, w: 40, h: 40 },
  },
  {
    name: 'Wrecking Ball',
    text: 'Until the glow runs out, you smash pins and breakable walls, roll faster, and cross bumps and pitfalls more easily.',
    powerUp: MIDDLE,
  },
  {
    name: 'Walls',
    text: 'They block the way, and a fast ball bounces off them.',
    walls: [
      HALLWAY[0],
      { x: MIDDLE.x - CONFIG.wallThickness / 2, y: 0, w: CONFIG.wallThickness, h: 36 },
    ],
  },
  {
    name: 'Breakable walls',
    text: 'A Wrecking Ball cracks them. If a hole or ramp glows, it leads to one.',
    walls: HALLWAY,
    breakable: MIDDLE.x,
  },
  {
    name: 'Pins',
    text: 'Short stubs on the walls. Steer around them, or they\'ll stop you.',
    walls: HALLWAY,
    pins: [
      { x: 25, y: 6, w: CONFIG.pinThickness, h: CONFIG.pinLength + 2 },
      { x: 53, y: PICTURE.h - 8 - CONFIG.pinLength, w: CONFIG.pinThickness, h: CONFIG.pinLength + 2 },
    ],
  },
  {
    name: 'Bumps',
    text: 'You need some speed to get over one. Too slow, and you roll back.',
    walls: HALLWAY,
    bump: MIDDLE.x,
  },
  {
    name: 'Pitfalls',
    text: 'They catch a slow ball. Tilt back and forth to rock it out.',
    pit: MIDDLE,
  },
  {
    name: 'Holes',
    text: 'In mazes with 2 layers, they drop you to the blue layer below.',
    hole: MIDDLE,
  },
  {
    name: 'Ramps',
    text: 'They take you from the blue layer back up to the red one.',
    ramp: MIDDLE,
  },
];

const demoBoard = document.getElementById('instructions-board');
const demoCanvas = document.getElementById('instructions-canvas');
const demoCtx = demoCanvas.getContext('2d');
const instructionsList = document.getElementById('instructions');
const backBtn = document.getElementById('instructions-back-btn');
instructionsList.append(...INSTRUCTIONS.map((item) => {
  const li = document.createElement('li');
  li.innerHTML = `<div class="picture"></div><div><h2>${item.name}</h2><p>${item.text}</p></div>`;
  return li;
}));

let demo = null; // { w, h, scale, shown, blue, goalTime }: what only this board has

// --- Building the board --------------------------------------------------------

// Puts everything where the page has left room for it, and the ball in its circle.
function buildDemo() {
  const pictures = [...instructionsList.querySelectorAll('.picture')];
  const scale = pictures[0].offsetWidth / PICTURE.w; // screen pixels for each of the game's own pixels
  const w = demoBoard.clientWidth / scale;
  const h = demoBoard.clientHeight / scale;
  demo = { w, h, scale, shown: [], blue: null, goalTime: 0 };

  const L = { origin: 0, walls: [], pins: [], cracked: [], bumps: [], pits: [], colors: CONFIG.layerColors[0] };
  portals = [];
  powerUps = [];
  INSTRUCTIONS.forEach((item, i) => {
    const x = pictures[i].offsetLeft / scale;
    const y = pictures[i].offsetTop / scale;
    const moved = (thing) => ({ ...thing, x: x + thing.x, y: y + thing.y });
    demo.shown.push(...(item.walls || []).map(moved));
    L.pins.push(...(item.pins || []).map((p) => ({ ...moved(p), pin: true, smashed: false })));
    if (item.start) startPos = moved(item.start);
    if (item.goal) goalZone = moved(item.goal);
    if (item.bump) L.bumps.push(ridge(x + item.bump, y + CONFIG.wallThickness, x + item.bump, y + PICTURE.h - CONFIG.wallThickness));
    if (item.pit) L.pits.push({ ...moved(item.pit), radius: CONFIG.pitRadius, ball: 'out' });
    // The hole and the ramp lead to each other.
    if (item.hole || item.ramp) portals.push({ id: portals.length, ramp: !!item.ramp, ...moved(item.hole || item.ramp) });
    if (item.ramp) demo.blue = { x, y };
    if (item.powerUp) {
      L.pits.push({ ...moved(item.powerUp), radius: CONFIG.powerUpPitRadius, golden: true, ball: 'out' });
      powerUps.push({ layer: 0, ...moved(item.powerUp), time: DEMO_POWER_TIME * DEMO_SPEED, walls: [], taken: false });
    }
    if (item.breakable) {
      // On the grid the other walls are on, it would be at this line and row (see crackedRect).
      const wall = { layer: 0, orient: 'v', line: (x + item.breakable) / CONFIG.cellSize, cell: (y + CONFIG.wallThickness / 2) / CONFIG.cellSize };
      L.cracked.push({ ...wall, ...crackedRect(wall, 0), cracked: true, smashed: false, flash: 0 });
      powerUps[0].walls.push({ ...wall, via: null, called: false });
    }
  });
  demo.shown.push(...L.cracked, ...L.pins);

  // The edges of the board and the Back button stop the ball as well.
  const edge = 100;
  L.walls = demo.shown.concat(
    { x: -edge, y: -edge, w: edge, h: h + 2 * edge },
    { x: w, y: -edge, w: edge, h: h + 2 * edge },
    { x: -edge, y: -edge, w: w + 2 * edge, h: edge },
    { x: -edge, y: h, w: w + 2 * edge, h: edge },
    { x: backBtn.offsetLeft / scale, y: backBtn.offsetTop / scale, w: backBtn.offsetWidth / scale, h: backBtn.offsetHeight / scale });

  layers = [L];
  setLayer(0);
  power = null;
  shards = [];
  sparks = [];
  waitingSparks = [];
  ballToStart();
  flattenBoard();

  const sharp = Math.max(1, window.devicePixelRatio || 1);
  demoCanvas.width = Math.round(demoBoard.clientWidth * sharp);
  demoCanvas.height = Math.round(demoBoard.clientHeight * sharp);
  demoCtx.setTransform(sharp * scale, 0, 0, sharp * scale, 0, 0);
}

function ballToStart() {
  ball = { x: startPos.x, y: startPos.y, vx: 0, vy: 0, scale: 1 };
  phase = 'ready';
  teleport = null;
  disarmed = null;
  lastTiltDir = { x: 0, y: 0 };
  heldTilt.x = heldTilt.y = 0;
}

function flattenBoard() {
  tilt.x = tilt.y = 0;
  tiltVelocity.x = tiltVelocity.y = 0;
  demoBoard.style.transform = '';
}

// --- Playing -------------------------------------------------------------------

// Called by frame() in game.js while this screen is showing.
function updateInstructions(dt) {
  updateTilt(dt);
  demoBoard.style.transform = tiltBoard.style.transform;

  if (phase === 'playing') updateDemoBall(dt * DEMO_SPEED);
  else if (phase === 'teleporting') updateDemoTeleport(dt);
  else if (phase === 'won') {
    pullToGoal(dt * DEMO_SPEED);
    if (power) {
      power.left += dt; // its time stands still, but it keeps glowing
      updatePower(dt);
    }
    demo.goalTime -= dt;
    if (demo.goalTime <= 0) {
      power = null;
      ballToStart();
    }
  }
  updateEffects(dt);
  if (!power && phase !== 'won') putBack(); // from the goal, everything goes back along with the ball
  if (keysDown.size > 0) keepBallInView();
  drawInstructions();
}

function updateDemoBall(dt) {
  updateBall(dt);
  if (phase !== 'playing' || pitDepthAtBall() > 0 || bumpHeightAtBall() > 0) return;
  const keep = Math.max(0, 1 - DEMO_DRAG * dt);
  ball.vx *= keep;
  ball.vy *= keep;
}

// Like updateTeleport() in game.js, but the other end is somewhere else on the same board.
function updateDemoTeleport(dt) {
  const tp = teleport;
  tp.t += dt;
  const k = Math.min(1, tp.t / CONFIG.teleportTime);
  if (!tp.switched) {
    ball.x = tp.from.x + (tp.portal.x - tp.from.x) * k;
    ball.y = tp.from.y + (tp.portal.y - tp.from.y) * k;
    ball.scale = 1 - k;
    if (k < 1) return;
    const other = portals[1 - tp.portal.id];
    ball.x = other.x;
    ball.y = other.y;
    disarmed = other.id; // don't go straight back
    tp.switched = true;
    tp.t = 0;
  } else {
    ball.scale = k;
    if (k < 1) return;
    teleport = null;
    phase = 'playing';
  }
}

// Called by win() in game.js.
function reachDemoGoal() {
  phase = 'won';
  demo.goalTime = DEMO_GOAL_TIME;
  if (power) power.left = Math.max(power.left, 0.3); // so its spikes don't stop halfway in
  throwConfetti();
}

// Like a spring that stops in the middle without swinging back and forth.
function pullToGoal(dt) {
  const dx = goalZone.x + goalZone.w / 2 - ball.x;
  const dy = goalZone.y + goalZone.h / 2 - ball.y;
  ball.vx += (DEMO_GOAL_PULL * DEMO_GOAL_PULL * dx - 2 * DEMO_GOAL_PULL * ball.vx) * dt;
  ball.vy += (DEMO_GOAL_PULL * DEMO_GOAL_PULL * dy - 2 * DEMO_GOAL_PULL * ball.vy) * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
}

function throwConfetti() {
  const [shortest, longest] = CONFETTI_TIME;
  for (let i = 0; i < 70; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 80;
    shards.push({
      x: goalZone.x + Math.random() * goalZone.w,
      y: goalZone.y + Math.random() * goalZone.h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 2.5,
      left: shortest + Math.random() * (longest - shortest),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    });
  }
}

// Once the Wrecking Ball has run out, everything comes back, so you can try it again. Things
// wait until the ball is out of their way.
function putBack() {
  const away = (x, y) => Math.hypot(ball.x - x, ball.y - y) > 60;
  for (const p of powerUps) if (p.taken && away(p.x, p.y)) p.taken = false;
  for (const w of layers[0].pins.concat(layers[0].cracked)) {
    if (w.smashed && away(w.x + w.w / 2, w.y + w.h / 2)) w.smashed = false;
  }
}

// In a small window the board is higher than the screen.
function keepBallInView() {
  const margin = 90;
  const y = demoBoard.offsetTop + ball.y * demo.scale - instructionsScene.scrollTop;
  const bottom = instructionsScene.clientHeight - margin;
  if (y < margin) instructionsScene.scrollTop += y - margin;
  else if (y > bottom) instructionsScene.scrollTop += y - bottom;
}

// Keys on this screen (see "Input" in game.js). SHUFFLE doesn't count here.
function instructionsKey(e, onButton) {
  if (ARROWS[e.key]) {
    e.preventDefault(); // stop the page from scrolling
    keysDown.set(ARROWS[e.key], ARROWS[e.key]);
    if (phase === 'ready') phase = 'playing';
  } else if (e.repeat) {
    if (e.key === 'Enter') e.preventDefault(); // holding Enter shouldn't click through the screens
  } else if (e.key === 'Escape' || (e.key === 'Enter' && !onButton)) {
    closeInstructions();
  } else if (e.key.toLowerCase() === 'r') {
    buildDemo();
  }
}

// --- Drawing -------------------------------------------------------------------

// In the same order as draw() in game.js.
function drawInstructions() {
  const gameCtx = ctx;
  ctx = demoCtx;
  ctx.clearRect(0, 0, demo.w, demo.h);
  const L = { ...layers[0], walls: demo.shown };

  // A piece of layer 2 for the ramp
  const blue = CONFIG.layerColors[1];
  const { x, y } = demo.blue;
  const floor = ctx.createLinearGradient(x, y, x + PICTURE.w, y + PICTURE.h);
  floor.addColorStop(0, blue.floor);
  floor.addColorStop(1, blue.floorDark);
  roundedRect(x, y, PICTURE.w, PICTURE.h, 6);
  ctx.fillStyle = floor;
  ctx.fill();

  drawStartMark();
  drawGoalZone(goalZone);
  for (const p of portals) (p.ramp ? drawPad : drawHole)(p);
  drawPits(L);
  drawBumps(L);
  drawPowerUps();
  drawWalls(L);
  drawCracks(L);
  drawShards(L);
  drawBall();
  drawSparks();
  ctx = gameCtx;
}

// --- Opening and closing ---------------------------------------------------------

let leaveInstructions = null; // puts the game back and returns to the screen you came from

function openInstructions() {
  const cameFrom = scene; // 'title' or 'menu'
  const putGameBack = setGameAside();
  leaveInstructions = () => {
    putGameBack();
    showScene(cameFrom);
  };
  showScene('instructions');
  instructionsScene.scrollTop = 0;
  buildDemo(); // only now, since nothing on the page has a size before it's showing
  backBtn.focus({ preventScroll: true });
}

function closeInstructions() {
  flattenBoard();
  leaveInstructions();
}

bindButton('instructions-btn', openInstructions);
bindButton('menu-instructions-btn', openInstructions);
bindButton('instructions-back-btn', closeInstructions);
window.addEventListener('resize', () => { if (scene === 'instructions') buildDemo(); });
