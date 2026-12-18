// =============================================================================
// maze.js — builds a random square maze.
//
// The maze is a grid of cells (size x size). Between neighbouring cells there
// is either a wall or an opening. We use the "recursive backtracker" method,
// which carves one winding path through every cell, so there is always exactly
// one route between any two points (a "perfect" maze).
//
// Wall storage:
//   h[line][col]  -> a HORIZONTAL wall on grid line `line` (0..size),
//                    spanning column `col`. Line 0 is the top edge,
//                    line `size` is the bottom edge.
//   v[row][line]  -> a VERTICAL wall on grid line `line` (0..size),
//                    spanning row `row`. Line 0 is the left edge,
//                    line `size` is the right edge.
//   true = wall present, false = open.
// =============================================================================

// `mask` (optional) gives the maze a shape: mask[r][c] = true for cells that
// are part of the maze. Cells outside it stay walled off and are never used.
function generateMaze(size, mask) {
  // Start with every wall in place.
  const h = [];
  const v = [];
  for (let line = 0; line <= size; line++) h.push(new Array(size).fill(true));
  for (let row = 0; row < size; row++) v.push(new Array(size + 1).fill(true));

  // --- Carve passages -------------------------------------------------------
  // Cells outside the shape count as already visited, so they're never carved.
  const visited = [];
  let first = null;
  let cellCount = 0;
  for (let r = 0; r < size; r++) {
    visited.push([]);
    for (let c = 0; c < size; c++) {
      const inside = !mask || mask[r][c];
      visited[r][c] = !inside;
      if (inside) { cellCount++; if (!first) first = { r, c }; }
    }
  }

  const stack = [first];
  visited[first.r][first.c] = true;

  while (stack.length > 0) {
    const { r, c } = stack[stack.length - 1];

    // Which neighbours haven't been visited yet?
    const options = [];
    if (r > 0 && !visited[r - 1][c]) options.push({ r: r - 1, c, dir: 'up' });
    if (r < size - 1 && !visited[r + 1][c]) options.push({ r: r + 1, c, dir: 'down' });
    if (c > 0 && !visited[r][c - 1]) options.push({ r, c: c - 1, dir: 'left' });
    if (c < size - 1 && !visited[r][c + 1]) options.push({ r, c: c + 1, dir: 'right' });

    if (options.length === 0) {
      stack.pop(); // dead end: step back
      continue;
    }

    // Pick a random neighbour and knock down the wall between us.
    const next = options[Math.floor(Math.random() * options.length)];
    if (next.dir === 'up') h[r][c] = false;
    if (next.dir === 'down') h[r + 1][c] = false;
    if (next.dir === 'left') v[r][c] = false;
    if (next.dir === 'right') v[r][c + 1] = false;

    visited[next.r][next.c] = true;
    stack.push({ r: next.r, c: next.c });
  }

  const maze = { size, h, v, mask: mask || null, cellCount, start: first, goal: null };

  // A default goal: the cell farthest (by path) from the start.
  // (layers.js picks the real start and goal for the two-layer game.)
  maze.goal = findFarthestCell(maze, maze.start);
  return maze;
}

// Is cell (r, c) part of the maze's shape?
function inShape(maze, r, c) {
  return !maze.mask || maze.mask[r][c];
}

// Can you walk from cell (r, c) one step in direction `dir`?
function canMove(maze, r, c, dir) {
  if (dir === 'up') return r > 0 && !maze.h[r][c];
  if (dir === 'down') return r < maze.size - 1 && !maze.h[r + 1][c];
  if (dir === 'left') return c > 0 && !maze.v[r][c];
  if (dir === 'right') return c < maze.size - 1 && !maze.v[r][c + 1];
  return false;
}

// Breadth-first search: returns the cell with the longest path from `from`.
function findFarthestCell(maze, from) {
  const dist = [];
  for (let r = 0; r < maze.size; r++) dist.push(new Array(maze.size).fill(-1));
  dist[from.r][from.c] = 0;

  const queue = [from];
  let farthest = from;
  const steps = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };

  while (queue.length > 0) {
    const cell = queue.shift();
    if (dist[cell.r][cell.c] > dist[farthest.r][farthest.c]) farthest = cell;

    for (const dir in steps) {
      if (!canMove(maze, cell.r, cell.c, dir)) continue;
      const nr = cell.r + steps[dir][0];
      const nc = cell.c + steps[dir][1];
      if (dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[cell.r][cell.c] + 1;
      queue.push({ r: nr, c: nc });
    }
  }
  return farthest;
}
