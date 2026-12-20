// =============================================================================
// levels.js — the game levels: fixed mazes that are the same for every player.
//
// The levels themselves are in level-data.js, 10 for each maze size and number of
// layers. This file turns one of them into a maze the game can build.
//
// In level-data.js, every level has:
//   walls: for each layer, the walls as 1 (wall) and 0 (open), row by row. h and v
//          mean the same as in maze.js.
//   goal:  the cell of the finish, as row,column (the start is always 0,0)
//   gates, buttons: rotating wall sections and the pads for them, only in some levels (see
//          gates.js)
//   holes: two layers only. Each is row,column,side, on layer 1. The side is the wall
//          the hole is up against.
//   powerUps: the Wrecking Balls. Each has its place (at) as layer (1 or 2),row,column, and
//          the walls it cracks: direction of the wall (v or h),grid line,row or column. A
//          wall on the other layer has that layer (1 or 2) added at the end. `seconds` is how
//          long it lasts, only for one that shouldn't use the normal time (see powerUpSeconds)
//   easy, normal, hard: the obstacles for each choice of the Obstacles setting, per layer
//     pins:  grid x,grid y,direction it sticks out
//     bumps: direction of the ridge (v or h),grid line,row or column
//     pits:  row,column,side
//
// Triangle and circle levels (level-data-shapes.js) have their cells numbered as in triangle.js
// and circle.js, and everything else in hallway widths from the triangle's tip or the circle's
// middle, as their obstacles are placed (see placeShapeObstacles):
//   walls: for each layer, one letter per cell: which of its neighbours with a higher number it
//          has no wall to, as bits (in the order neighbourIds gives them), written in base 36
//   goal:  the cell of the finish (the start is always the same cell)
//   holes: cell on layer 1,cell on layer 2,the cell on layer 1 the hole's wall is shared with
//   powerUps: at is layer,cell. The walls are cell-cell, with the layer added (,1 or ,2) for a
//          wall on the other layer
//   pins:  x,y,nx,ny: where it sticks out of the wall, and which way
//   bumps: x,y,nx,ny,x,y,nx,ny: its two ends on the walls, each with the way out of that wall
//   pits:  x,y
// =============================================================================
'use strict';

const SIDES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }; // dx, dy

// The size of each layer, such as '10x8', or just '10' with one layer. Other shapes than the
// square start with their name, such as 'triangle10x7' or 'circle9x7'. It names a set of levels in
// level-data.js, and it's part of the names the best times are saved under.
function mazeName() {
  const size = Number(settings.mazeSize);
  const square = settings.shape === 'square';
  const gap = { triangle: TRIANGLE.layerGap, circle: CIRCLE.layerGap }[settings.shape];
  const below = square ? layer2Size(size) : size - gap;
  return (square ? '' : settings.shape) + size + (settings.layerCount === '2' ? 'x' + below : '');
}

// The levels for the chosen shape, maze size and layers.
function currentLevels() {
  return LEVELS[mazeName()] || [];
}

// Gives a level (counted from 1) in the same form as a random maze (see game.js).
function readLevel(number) {
  const level = currentLevels()[number - 1];
  if (settings.shape !== 'square') {
    const world = readShapeLevel(level);
    // Every other triangle level with one layer has one-way flaps (see triangle-obstacles.js).
    if (settings.shape === 'triangle' && world.mazes.length === 1 && number % 2 === 0) addFlaps(world);
    return world;
  }
  const list = (text) => text.split(' ').filter(Boolean).map((item) => item.split(','));
  const wallRows = (text) => text.split(' ').map((row) => [...row].map((c) => c === '1'));
  const cell = (text) => ({ r: Number(text.split(',')[0]), c: Number(text.split(',')[1]) });
  const gridLine = ([orient, line, at]) => ({ orient, line: Number(line), cell: Number(at) });
  const spot = ([r, c, side]) => ({ r: Number(r), c: Number(c), dx: SIDES[side][0], dy: SIDES[side][1] });

  return {
    mazes: level.walls.map(({ h, v }) => {
      const maze = { h: wallRows(h), v: wallRows(v), mask: null };
      maze.size = maze.v.length;
      return maze;
    }),
    start: { r: 0, c: 0 },
    goal: cell(level.goal),
    gates: level.gates && list(level.gates).map(([gx, gy, arms, turn, color]) => (
      { gx: Number(gx), gy: Number(gy), arms, turn: Number(turn), color: Number(color) })),
    buttons: level.gates && list(level.buttons).map(([r, c, way, color]) => ({ r: Number(r), c: Number(c), way, color: Number(color) })),
    portals: list(level.holes).map(spot),
    powerUps: (level.powerUps || []).map(({ at, walls, seconds }) => {
      const [layer, r, c] = at.split(',').map(Number);
      return { layer: layer - 1, r, c, seconds, walls: list(walls).map((w) => ({ ...gridLine(w), layer: Number(w[3] || layer) - 1 })) };
    }),
    obstacles: level[settings.obstacles].map(({ pins, bumps, pits }) => ({
      pins: list(pins).map(([gx, gy, dir]) => ({ gx: Number(gx), gy: Number(gy), dir })),
      bumps: list(bumps).map(gridLine),
      pits: list(pits).map(spot),
    })),
  };
}

// -----------------------------------------------------------------------------
// Triangle and circle levels
// -----------------------------------------------------------------------------
const shapeModule = (name) => (name === 'circle' ? CIRCLE : TRIANGLE);

// A layer with no openings yet: as big as `size`.
function blankShapeMaze(shape, size) {
  const maze = shape === CIRCLE ? { size, grid: CIRCLE.gridFor(size) } : { size };
  const cells = shape === CIRCLE ? maze.grid.total : size * size;
  return Object.assign(maze, { open: new Set(), links: Array.from({ length: cells }, () => []) });
}

// Each cell's neighbours with a higher number: the ones its letter is about.
const higherNeighbours = (shape, maze, id) => shape.neighbourIds(maze, id).filter((n) => n > id && n < maze.links.length);

// A layer's walls as letters, and back.
function shapeWallCode(shape, maze) {
  return maze.links.map((_, id) => higherNeighbours(shape, maze, id)
    .reduce((bits, n, i) => bits + (maze.links[id].includes(n) ? 1 << i : 0), 0).toString(36)).join('');
}
function readShapeMaze(shape, size, code) {
  const maze = blankShapeMaze(shape, size);
  [...code].forEach((letter, id) => {
    const bits = parseInt(letter, 36);
    higherNeighbours(shape, maze, id).forEach((n, i) => {
      if (!(bits & (1 << i))) return;
      maze.open.add(id + '-' + n);
      maze.links[id].push(n);
      maze.links[n].push(id);
    });
  });
  maze.walls = shape.wallsOf(maze);
  return maze;
}

// Where the ball starts: the triangle's tip, or the circle's top cell.
function shapeStart(shape, maze) {
  return shape === CIRCLE ? maze.grid.first[maze.grid.size] : 0;
}

function readShapeLevel(level) {
  const shape = shapeModule(settings.shape);
  const size = Number(settings.mazeSize);
  const sizes = [size, size - shape.layerGap];
  const list = (text) => text.split(' ').filter(Boolean).map((item) => item.split(',').map(Number));
  const point = ([x, y, nx, ny]) => ({ x, y, nx, ny });
  const mazes = level.walls.map((code, i) => readShapeMaze(shape, sizes[i], code));
  const world = {
    shape: settings.shape,
    mazes,
    start: shapeStart(shape, mazes[0]),
    goal: level.goal,
    portals: list(level.holes).map(([cell1, cell2, side]) => ({ cell1, cell2, side })),
    powerUps: (level.powerUps || []).map(({ at, walls, seconds }) => {
      const [layer, id] = at.split(',').map(Number);
      return {
        layer: layer - 1, id, seconds,
        walls: walls.split(' ').map((w) => {
          const [pair, other] = w.split(',');
          const [a, b] = pair.split('-').map(Number);
          return { layer: other ? Number(other) - 1 : layer - 1, a, b };
        }),
      };
    }),
    spin: level.spin && { ring: Number(level.spin.split(',')[0]), dir: Number(level.spin.split(',')[1]) },
    obstacles: level[settings.obstacles].map(({ pins, bumps, pits, sticky }) => ({
      sticky: list(sticky || '').map(([r, a1, a2]) => ({ r, a1, a2 })),
      pins: list(pins).map(point),
      bumps: list(bumps).map((b) => ({ ends: [point(b.slice(0, 4)), point(b.slice(4))] })),
      pits: list(pits).map(([x, y]) => ({ x, y })),
    })),
  };
  world.powerSize = equivalentSize(world, shape);
  return world;
}

// A level as it's saved (used by the level builder in tilt-maze-tools).
function shapeLevelText(shape, world, sets) {
  const n = (v) => +v.toFixed(3);
  const point = (p) => [n(p.x), n(p.y), n(p.nx), n(p.ny)].join();
  const layer = (o) => `{ pins: '${o.pins.map(point).join(' ')}', ` +
    `bumps: '${o.bumps.map((b) => b.ends.map(point).join()).join(' ')}', ` +
    `pits: '${o.pits.map((p) => [n(p.x), n(p.y)].join()).join(' ')}'` +
    (o.sticky && o.sticky.length ? `, sticky: '${o.sticky.map((s) => [n(s.r), n(s.a1), n(s.a2)].join()).join(' ')}'` : '') + ' }';
  const wall = (p, w) => Math.min(w.a, w.b) + '-' + Math.max(w.a, w.b) + (w.layer === p.layer ? '' : ',' + (w.layer + 1));
  const powerUps = (world.powerUps || []).map((p) => `{ at: '${p.layer + 1},${p.id}', walls: '${p.walls.map((w) => wall(p, w)).join(' ')}'` +
    (p.seconds ? `, seconds: ${p.seconds}` : '') + ' }');
  return '    {\n' +
    `      walls: [${world.mazes.map((m) => `'${shapeWallCode(shape, m)}'`).join(', ')}],\n` +
    `      goal: ${world.goal},\n` +
    `      holes: '${world.portals.map((p) => [p.cell1, p.cell2, p.side].join()).join(' ')}',\n` +
    (powerUps.length ? `      powerUps: [${powerUps.join(', ')}],\n` : '') +
    (world.spin ? `      spin: '${world.spin.ring},${world.spin.dir}',\n` : '') +
    ['easy', 'normal', 'hard'].map((d) => `      ${d}: [\n` + sets[d].map((o) => '        ' + layer(o) + ',\n').join('') + '      ],\n').join('') +
    '    },\n';
}
