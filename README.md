# Tilt Maze

A digital version of the handheld ball-in-maze toy, with one or two layers. Tilt the board to roll the steel ball from the start (dashed circle, top-left) to the checkered finish. With two layers, the finish can't be reached on the top layer alone: you have to drop through the right hole and find your way back up.

## How to play

The game is made for phones, and works on a computer too.

1. On a computer, double-click `index.html`. It opens in your web browser, with no install needed. On a phone, open it from a web address (see Putting it online below).
2. Press **Play** and pick a level, or **Settings** to change the maze size and other settings first. **How-To** explains what you'll find in the mazes: pick a shape at the top to see what's in its mazes. It's a working board: you can roll the ball around on it and try everything out. The ball is a bit slower there than in a maze, so it's easier to control. Things you break come back once the Wrecking Ball has run out.
3. **Drag** anywhere on the screen, with a finger or the mouse, to tilt the board, up to 10°. The further you drag, the steeper the tilt. Let go and the board settles back to a slight lean in the direction you last tilted.
4. The timer starts on your first tilt and stops when the ball reaches the checkered finish.

With **Controls** set to **Phone tilt**, tilt the phone instead. The way you hold it when a maze starts counts as level, and a tap on the screen re-centers. It needs a phone and a secure (https) web address. An iPhone asks permission the first time.

The keyboard works as well, for testing on a computer:

| Key (during the game) | Action |
|---|---|
| Arrow keys | Tilt the board all the way (hold two for diagonals) |
| R | Restart the same maze |
| L | Level selection (pauses the game) |
| M | Sound on or off |
| N | Another random maze (only in a random maze) |
| Esc | Pause and open the settings menu. Press Esc or Enter there to resume |
| Enter | Next level, or another random maze (after winning) |
### Levels

Every maze size has 10 levels with one layer and 10 with two (size 4 only has one layer): 130 in total for the square. The triangle and circle have their own: 120 for the triangle (sizes 5 to 11 with one layer, 7 to 11 with two) and 130 for the circle (5 to 11 with one layer, 6 to 11 with two). They're saved in the game, so everyone who plays Level 3 with the same settings gets exactly the same walls, holes and obstacles.

- The level selection shows the levels for your current maze size and layers, with your best time for each one. You can switch the size and layers at the top, the same as in the settings. Finished levels are light. All levels are open from the start.
- Easy, Normal and Hard versions of a level have the same walls and holes, but their own saved obstacles.
- The levels go roughly from easiest to hardest, based on how long a computer test player needed for them.
- **Random maze** makes a new maze each time, as before.

The levels were picked from thousands of random mazes for their wall layouts (a long route, real wrong turns, good use of both layers) and for being different from each other. The test player finished every one of them on all three difficulties.

Triangle and circle levels were made the same way, from 70 random mazes for each kind with one layer and 30 with two (each of those already the best of several, see `triangle.js` and `circle.js`). Their test player is a version that can drive those shapes. They're in `level-data-shapes.js`.

### Rotating sections and pads

Half the square levels with one layer (Levels 2, 4, 6, 8 and 10 of every size) have L- and T-shaped wall sections that turn around a pivot, and wall-mounted pads that turn them. Bumping a pad turns every section of its color, and bumping it again turns them back. A pad only works again once the ball has left its cell. The finish can't be reached without them. Gold has round pivots, green has square ones.

Green joins gold in Levels 8 and 10 of 8×8 and 9×9, and Levels 6, 8 and 10 of 10×10.

Pads can be anywhere, often down a side branch. They're made by `build-switch-levels.js` in `tilt-maze-tools`, which only keeps a layout if every section matters and none doubles up on another, every pad is needed to finish (no spares or decoys), there are no obstacles right by a pad, and you can't get stuck.

### Settings

Open the settings from the title screen, or with Settings during a game. The game remembers them between visits.

| Setting | Choices |
|---|---|
| Shape | Square, Triangle or Circle: the pictures at the top of the settings and the level selection. The picked one is in color |
| Maze size | Square: 4 to 10 cells per side. Triangle: 5 to 11 rows. Circle: 5 to 11 cells across, through the middle |
| Layers | 1 (a regular maze) or 2 |
| Obstacles | Easy, Normal or Hard (see Obstacles below) |
| Controls | Drag or Phone tilt (see How to play) |
| Sound | On or Off. The sound effects are made by the browser (`sound.js`), so there are no sound files. The title screen's demo mazes have them too, once you've clicked or tapped the page |

Size 4 is too small for 2 layers, so each of those two choices is greyed out while the other is picked. Every level keeps its own best time for each choice of obstacles. Random mazes have one best time per combination of settings.

### Pausing

Opening the settings menu during a game pauses it, including the timer. So does opening the level selection. **Main Menu**, in the settings menu, goes back to the title screen and keeps the game paused. **Resume Game** (on both screens, or Esc) carries on exactly where you left off, with the ball still moving as it was. **New Game** opens the level selection. Your paused game is only lost once you start another one.

- Changing the shape, maze size, layers or obstacles greys out Resume Game, since those need another maze. Change them back and it works again.
- You can change the controls and still resume.
- If you change any of these partway through, the finish time counts toward the ones you finish with.

### One layer

A regular maze with no holes or pads. There's exactly one route from the start to the finish, and everything else is a dead end. The finish is always the spot with the longest route from the start. One-layer and two-layer mazes keep separate best times.

### Two layers

- **Layer 1** (red) is on top and has the size you picked. **Layer 2** (blue) sits directly underneath, centered, and is 2 cells smaller per side (10×10 has an 8×8 below it). The board's color tells you which one you're on. Only that layer is shown, so you have to remember the layout of the other one.
- **Holes** on layer 1 drop the ball straight down to the same spot on layer 2. They sit to one side of the hallway, so you can roll past them.
- **Pads** (with an up arrow, called ramps on the How-To screen) on layer 2 lift the ball straight back up to the same spot on layer 1. Each pad sits directly under a hole.
- The spot you arrive on doesn't send you back until you've rolled off it.
- Each layer is cut into areas that can't reach each other on that layer. The biggest mazes (sizes 9 and 10) follow the full plan:
  - The **start area** has 4 holes, and only one leads toward the finish.
  - One hole drops into a **dead-end trap** section, and the only way out is back up.
  - Two holes drop into the **big loop** section of layer 2. You can come back up through the other hole, or up into a **side area** of layer 1 that's still cut off from the finish.
  - The **right hole** drops into a section with a second pad, which leads up to the **finish area**.

Smaller mazes don't have room for all of that, so they leave parts out:

| Size | Holes in the start area | Side area |
|---|---|---|
| 9 and 10 | Right hole, dead end, 2 loop holes | Yes |
| 8 | Right hole, dead end, 2 loop holes | No |
| 7 | Right hole, plus either the dead end or the 2 loop holes (random) | No |
| 6 | Right hole, dead end | No |
| 5 | Right hole only | No |

On top of these, there's always one more hole by the finish, above the pad that leads up to it.

The plans are `LAYER_PLANS` at the top of `layers.js`, and `LAYER_LAYOUTS` below it sets which size uses which.

### Making every part of the maze count (two layers)

You can see the whole layer you're on, so a branch that leads nowhere just gets ignored. The generator works to avoid that:

- **Holes go at the ends of branches** where possible, so going down a branch has a purpose.
- **Big branches that lead nowhere become loops** (sizes 7 and up). A wall at the far end is opened onto another hallway in the same area, which turns a dead end into an alternative route, for example a longer way around versus a shortcut over a bump. These openings never join two separate areas, so the puzzle stays intact. The trap section and the side area are left as dead ends on purpose. An opening never leaves an empty room without walls, and sizes 5 and 6 get no loops at all, since they need every wall they have.
- **Best of many:** each new maze is built 60 to 400 times (more for small mazes, where every cell counts). The generator keeps the version where you have to cross the most of each layer, especially layer 2, and the correct route is longest. That avoids layouts where the pads are close together and the rest of layer 2 goes unused. It also avoids making the right hole simply the one nearest the start, when there's a choice of holes.

### Obstacles (on every layer)

The Obstacles setting changes how many there are and how they're placed. Smaller mazes have fewer, since the amounts depend on the hallways. These are the averages for a whole random maze at the biggest size (pins / bumps). Square mazes have no pitfalls; circle mazes do. Triangle mazes have their own obstacles (see below).

| | One layer (10×10) | Two layers (10×10 + 8×8) |
|---|---|---|
| Easy | 5 / 2 | 9 / 4 |
| Normal | 13 / 12 | 23 / 18 |
| Hard | 31 / 11 | 58 / 18 |

For comparison, a one-layer 6×6 maze has about 2 / 1 on Easy, 5 / 3 on Normal and 13 / 4 on Hard. In circle mazes, those with two layers get about half as many pitfalls for their size, since their holes are obstacles too.

- **Easy:** a couple of each to practice on, placed on the route to the finish where possible, so you actually meet them.
- **Normal:** takes some skill to reach the finish. Obstacles are spread out: different kinds of obstacles keep about a cell between them (`obstacleSpacing`, 1.6 cells between their middles), so they don't clump together. Easy does the same.
- **Hard:** far more pins than Normal, and no spacing. The challenge comes from how they work together: pins close to each other and to bumps, and pins across from pitfalls, holes and pads, so dodging the pin steers you toward them.

The saved levels were made before the spacing rule, so their Normal obstacles can still be close together.

**Small layers** (up to 6×6) have their own amounts, because a few percent more of very little wouldn't show. Normal is a bit lighter there, and Hard has clearly more of everything. They also get a minimum, as long as it fits: 2 pins, 1 bump and 2 pitfalls on Normal (just 1 pitfall in the tiniest layers, no bigger than a 4×4: `tinyLayerSize`), and 5 pins, 1 bump and 2 pitfalls on Hard. Bigger layers get at least 1 bump and 2 pitfalls on Normal and Hard too. (The pitfall minimums are for circle mazes.) Small mazes have little room for a bump's run-up, so without these minimums they'd often get just one bump and one pitfall.

The Obstacles setting also changes the ball's speed: 15% slower on Easy and 15% faster on Hard. Circle mazes are another 15% slower on every setting, since their curved walls keep the ball rolling (`ballSpeed` and `circleBallSpeed` in `game.js`).

Each choice keeps its own best times. The details below are for Normal.

- **Pins:** short stubs sticking out of the walls into the hallway. Steer around them, or the ball bounces off. Straight hallways of 3 or more cells get 1 to 3 pins depending on their length. The pins always alternate sides so the ball weaves between them, and there's always room for the ball to pass. In the square, a pin never sits partway down a dead end that leads to nothing, where it would do nothing.
- **Bumps** (shaded humps in the floor): span the full width of a hallway, so you can't go around them. Roll over with enough speed, or the ball gets turned back. Going over the top jolts the ball and takes about half its speed, so even a fast ball slows down. Only long straight hallways (4+ cells) get a bump, at most one each, with at least 2 cells on each side for a run-up. On Hard, a small layer with no room for that gets one in a shorter hallway instead, with the 2-cell run-up on the side you come from.

- **Pitfalls** (circle only; shaded dents in the floor): shallow pits along one side of a hallway, so you can steer past them. They pull the ball in like a hole and slow it like a bump. A fast ball rolls through with less speed and a bent path, but a slow one gets caught. To free it, tilt one way along the hallway and then the other, so the ball swings out. The pull fades over a few seconds, so you can't get stuck for good. A one-layer maze gets as many pits as it has bumps, mostly in straight hallways of 3 or more cells, and never right next to a bump, a hole or a pad. One of them is on the last 2 cells of the route before the finish, as a final trap (with two layers, whenever one fits there).

**Random circle mazes** get pins, bumps and pitfalls, with the same Easy, Normal and Hard amounts and the same rules. Their hallways aren't rows and columns, so lengths are measured in hallway widths instead of cells. Pins stick out of the ring walls, and bumps lie across the ring like a low spoke. A circle gets about as many obstacles as a square maze with the same floor space: a circle 9 (about the size of an 8×8) has about 8 / 5 / 3 on Normal. A pin never sits back to back with one in the hallway on the other side of the wall, since together they'd look like a wall crossing through.

`circle.js` and `triangle.js` describe their hallways (`hallways`), and `placeShapeObstacles` in `obstacles.js` places the obstacles in them. In the triangle, those amounts only say how many bumpers there are (see Triangle obstacles below).

Your best times are saved in your browser.

### Wrecking Ball

A power-up that rewards exploring: a spiked ball in a gold-rimmed pitfall, at the end of a branch you don't have to take. The detour leaves the route around the middle at the latest, since a power-up near the finish would be pointless.

**Only some levels have it.** In the square, that's half the levels with two layers (sizes 5 to 10), mostly Levels 2, 4, 6, 8 and 10; levels with one layer have rotating sections instead. 5×5 is too small for walls that make a real difference, so only its Level 3 has it. The circle is the same (two layers only, from 6 over 4 up, though 6 over 4 is so small that only its Level 2 has it). In the triangle, it's the bigger two-layer mazes (9 over 6 up to 11 over 8), mostly Levels 2, 5 and 8; levels with one layer have movable walls instead. Where a level had no good spot, a nearby one has it instead. Random mazes don't have it.

In two-layer mazes, power-ups and the walls they crack can each be on either layer, with at least one wall on the other layer in every maze. (An earlier version that stayed on one layer was dropped after play testing.)

A breakable wall has to matter: each one, by itself, saves at least 20% of the normal route (and never under 6 steps), and fetching a power-up and breaking its walls leaves 35% to 75% of the route, detour included. These rules are above `pickWalls` in `powerups.js`, and `place-power-ups.js` in `tilt-maze-tools` picks the levels.

While it lasts, the ball is spiked and keeps glowing gold, faster and faster as the time runs out:

- **Pins and bumpers** shatter when you touch them, and the ball hardly slows down. They stay broken until you restart.
- **Bumps and pitfalls** have half their strength, so they still slow you down but won't stop you for long.
- **Speed:** the ball picks up speed 25% faster, so it feels heavier.
- **Cracked walls:** every power-up has 1 or 2 walls of its own. They look like any other wall until you pick it up. Then sparks fly from the power-up to those walls and crack them, and the ball can break through. They're big shortcuts (see above). A cracked wall is never a side of the power-up's own cell, and every one is a shortcut by itself, not only together with another. A spot without such a wall gets no power-up. If the time runs out first, they stay cracked, and another power-up lets you break them after all.
- **Cracked walls on the other layer** (in mazes with 2 layers): the spark flies to the hole or pad that leads there, which then glows gold for as long as you can break the wall. Once you're on that layer, the spark flies on to the wall and cracks it.
- **Other walls and holes** are the same as always.

| Maze size | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|
| Seconds it lasts (at least) | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| Power-ups in the maze | 1 | 1 | 1 | 2 | 2 | 2 | 2 |

Some levels have just 1, where there was no good spot for a second one.

The power lasts longer the further the power-up is from the route: half a second more for every cell after the first 3. A level can set its own time instead, with `seconds` in `level-data.js`. The time stands still while the ball moves between layers and while the game is paused. Picking up a second one while the first still lasts adds its time to what's left. Restarting puts everything back.

**Triangle and circle mazes** work the same, with none in random mazes (`powerUpsInNewShapes` in `game.js` can turn them on there). With two layers, a level always has at least one cracked wall on the other layer. The cracked wall can be a straight piece or a piece of a ring. The time, the number of power-ups and the most walls each one cracks come from the table above, using the square size with about as much floor as layer 1 (between 4 and 10):

| Shape and size | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|
| Triangle counts as | 4 | 5 | 5 | 6 | 7 | 8 | 8 |
| Circle counts as | 4 | 5 | 6 | 7 | 8 | 9 | 10 |

The detour is measured in hallway widths rather than cells, since a triangle cell is smaller than a square's and a circle's outer cells are longer. Triangle cells are too small for the usual golden pitfall, so there it and the power-up are a bit smaller. No obstacle lands in a power-up's cell. The two wall rules above apply here too, measured in hallway widths.

### Triangle mazes

The board is a big triangle of small triangle cells. The ball starts at the top tip. It has its own levels (see Levels above) and its own obstacles, and Wrecking Balls work as in the square (see above).

- **Sizes:** 5 to 11 rows. Switching shapes keeps the nearest size there is.
- **The finish** is in a bottom corner at sizes 5, 6 and 9, and in the middle at the others. With one layer and size 9 or bigger, there can be a loop or two: they turn a long dead end into a second way that's always slower than the real route.
- **Two layers** (sizes 7 to 11): layer 2 is 3 rows smaller and sits centered under layer 1. It works like the square's two layers: holes on top, ramps underneath, and the finish can't be reached on layer 1 alone. Wrong holes can be anywhere, also on the real route.
- `triangle.js` makes the mazes. Best times are kept apart from the square's.

**Triangle obstacles.** Triangle mazes have no pins, bumps or pitfalls. They have:

- **Bumpers:** round posts against a wall that kick the ball away, spread along the way to the goal. A Wrecking Ball smashes them.
- **Turnstiles:** three-armed gates across a hallway on the way to the goal: 1 up to size 6, 2 at sizes 7 and 8, and 3 from size 9, on each layer, where they fit. The hub blocks the middle, so the ball only gets by along a wall, by running into the arm there or leaning on it with a good tilt. It turns one way along one wall and the other way along the other, and works from both sides.
- **Movable walls** (Levels 2, 4, 6, 8 and 10 with one layer): gold walls on a hinge that swing between two places, with a peg at each so they only go one way from there. Push one over to shut one path and open another, and go round to push it back. Wherever they're left, the goal can still be reached.

Bumpers and turnstiles are in random triangle mazes too; movable walls are only in levels. All three are in `triangle-obstacles.js`.

### Circle mazes (being tried out)

A circle's size is how many cells it is across, through the middle: 5 to 11 with one layer, and 6 to 11 with two. It has its own levels (see Levels above), and obstacles and Wrecking Balls work as in the square (see above).

- **Odd sizes:** the goal is a small round cell in the middle, with rings around it. Size 9 has 4 rings.
- **Even sizes:** there's no middle cell, only a point. The middle is a pie of 4 wedges, and the goal is one of them (at random), walled off from the other three, which make one hallway around it. Size 8 has the pie and 3 rings.

- Built like the toy: every ring starts as a hallway all the way around. Spokes cut each ring into curved hallways (at least 2 cells long): about one for every 4 cells, so you have to weave between the rings to get around them (`SPOKE_EVERY` in `circle.js`), and gaps in the circles join them. Each two hallways get at most one gap, so there's exactly one route, and the goal has one way in.
- Spokes rarely line up with one in the next ring. That's a preference, not a rule: many lined-up spokes make the ways too easy to see, and one that carries straight on through a ring wall makes a "+" that looks messy. A spoke in line with one in the ring inside is usually passed over (`AVOID_LINING_UP`), and lined-up spokes and crosses lower a maze's score (`LINED_UP_COST`, `CROSS_COST`). About 1 maze in 3 has one lined-up pair, and almost never more.
- Gaps rarely line up either: a cell with a gap on both its inner and outer side. While playing, your eyes are on the ball, so lined-up gaps show the way in at a glance. And the ball rolls straight through that ring with no wall to stop it at the hallway you want. A gap usually avoids the spot in line with one in the next ring (`AVOID_GAPS_IN_LINE`), and those that remain lower a maze's score (`GAP_IN_LINE_COST`). Half the mazes have none, and the rest mostly have one or two.
- The inner rings have fewer, longer cells (4, 8, then 16), so every gap is wide enough for the ball. From size 5 to 11 the mazes have 13, 20, 29, 36, 45, 52 and 61 cells.
- The route has to pass through all four quarters of the circle. Of 15 mazes, the best one is kept, scored as for the triangle.
- At size 5, the goal's one way in could leave the two halves of the maze joined only through the goal. Such mazes are thrown away.
- **Two layers (6 over 4 up to 11 over 9):** layer 2 is one ring smaller (2 cells less across) and sits centered under layer 1, so only layer 1's outer ring has nothing under it. The rings line up, so each layer 2 cell is right under the layer 1 cell with the same number. It works like the other shapes: the goal stays in the middle of layer 1 (a wedge at even sizes, like layer 2's own middle), but you can only reach it by coming up a ramp. The plan depends on the size (`LAYOUTS` in `circle.js`):
  - **6 over 4:** just the right hole and the ramp up to the goal's area.
  - **7 to 9:** a trap hole first, then the right hole and the ramp (or just the last two if that can't be built).
  - **10 and 11:** a loop on layer 2 with two holes into it, like the biggest square mazes (or the trap plan if that can't be built).
  - 5 over 3 can't be built: layer 2 would have only 5 cells. 7 over 5 takes longest to build (about half a second), since few layouts fit.

  Each hole sits against a ring wall or spoke that's there on both layers. At even sizes layer 2's cells are turned half a cell from layer 1's, so a spoke of layer 2 can be right where the hole would go. Then the hole and its ramp move to the nearest spot where the ball fits on both layers; otherwise the pull of the ramp could hold the ball where it can't go up. Wrong holes can be anywhere, also on the true route. Layouts with lined-up spokes or gaps score lower here too.
- `circle.js` makes the mazes. Sizes without two layers switch to 1 layer when you pick the circle.

**Circle obstacles.** Circle levels have no pins or bumps: they have pitfalls and sticky walls, and half the levels with one layer (Levels 2, 4, 6, 8 and 10 of every size) have a rotating hallway. On sizes 7 to 11, which ring turns varies from level to level. Levels 6, 8 and 10 of sizes 5 and 6 turn the outermost ring: the walls across it turn together with the circle wall inside it, since the board's edge stays put.

- **Rotating hallway** (darker, with arrows): one ring turns slowly, with its spokes and the circle wall around it, so its doorways keep moving. It goes round once in 36 seconds.
- **Sticky walls** (purple): patches on either side wall of a hallway, on a mix of rings. They slow a ball rolling along them and hold one that stops there, until you tilt away. Gooey strings join the ball to a patch it has touched, stretching and then snapping as it pulls away.

Both are set by `RINGS` in `rings.js`. `tidy-circle.js` in `tilt-maze-tools` places them, and keeps pitfalls well apart and out of dead ends that lead to nothing. Random circle mazes don't have any of this yet: they still get pins, bumps and pitfalls.

## Putting it online

The game is plain files, so GitHub Pages can host it as it is. Upload `index.html`, `style.css` and all the `.js` files from this folder, together. Leave out the PDFs: the filled-in feedback forms have testers' names and answers in them.

## Sharing with a play tester

Send the whole `tilt-maze` folder; zipping it is easiest. The tester unzips it and double-clicks `index.html`. All the files need to stay together.

## Files

| File | What it does |
|---|---|
| `index.html` | The page: the title screen, How-To, the settings menu, the level selection and the game screen |
| `style.css` | Colors, layout, and sizes of the page |
| `maze.js` | Generates a random maze for one layer |
| `layers.js` | Builds the whole maze. For two layers, cuts each layer into areas and places the holes |
| `obstacles.js` | Decides where pins, bumps and pitfalls go, and how many there are |
| `triangle-obstacles.js` | The triangle's bumpers, turnstiles and movable walls |
| `triangle.js` | Makes triangle mazes, with one or two layers |
| `circle.js` | Makes circle mazes, with one or two layers |
| `powerups.js` | Decides where the Wrecking Ball power-ups go, and which walls they crack |
| `settings.js` | The settings in the menu: their choices, defaults, and remembering them |
| `sound.js` | The sound effects, and how loud they are |
| `title.js` | The little maze on the title screen that plays itself, taking turns with the triangle and round ones |
| `title-triangle.js` | The triangle demo maze on the title screen: bumpers, a turnstile and a movable wall |
| `title-circle.js` | The round demo maze on the title screen: pitfalls, sticky walls and a turning ring |
| `gates.js` | The rotating wall sections and their pads |
| `rings.js` | The rotating hallway and sticky walls of the circle |
| `controls.js` | Tilting by dragging or by tilting the phone, and how sensitive each is |
| `level-data.js` | The 130 saved square levels |
| `level-data-shapes.js` | The 250 saved triangle and circle levels |
| `levels.js` | Turns a saved level into a maze, and explains how levels are written down |
| `instructions.js` | The How-To screen: its texts, and the board to try everything on, which uses the game's own physics and drawing |
| `game.js` | Everything else: switching screens, keyboard input, tilting, ball physics, moving between layers, drawing, timer |

## Tuning the feel

Open `game.js` in any text editor (Notepad works; [VS Code](https://code.visualstudio.com/) is nicer). The `CONFIG` block at the top holds all the settings, each with a comment. Settings for how things look and move apply everywhere. Settings for how many obstacles there are and where they go (such as `obstacleAmount`, `pinsPerRun`, `bumpChance` and `candidates`) only change random mazes, since the levels are already saved. Some examples:

- `smallBoardZoom`: how much small mazes are enlarged on screen. 0 keeps the cells the same size in every maze, and 1 makes every maze fill the space. It only changes the look, but a bigger zoom makes the ball seem faster.
- `holeOffset`: how far holes sit from the middle of the hallway.
- `candidates` (in `LAYER_LAYOUTS` in `layers.js`): how many layouts are built per two-layer maze before keeping the best. More means better use of the maze but a slower "New maze".
- `loopBranchMinCells`: how big an unused branch must be before it's turned into a loop. 0 turns this off.
- `maxTilt`: the maximum tilt angle.
- `tiltResponsiveness` / `tiltDamping`: how quickly and smoothly the board follows your tilt.
- `restTilt`: after you let go of the keys, the board keeps leaning in the last direction you tilted it. This is the size of that lean as a share of the max tilt: 0.1 means 10%, or 1°.
- `wobbleAmount`: how much the "hand" wobbles the board. Set it to 0 to turn the wobble off.
- `gravity`: how quickly the ball picks up speed.
- `rollingFriction`: how quickly the ball loses momentum on its own.
- `bounce`: how bouncy the walls are.
- `obstacleAmount`: the amounts for Easy, Normal and Hard. `pins` and `bumps` are compared with Normal (1.15 = 15% more). Square mazes have no pitfalls, and get 1.4 times the pins and 1.2 times the bumps (`obstaclesFor` in `game.js`). `pitsPerBump` is how many pitfalls there are for each bump (there's always at least the one before the finish). `combos: true` places obstacles so they work together. `min` is the fewest of each that a layer gets, if they fit.
- `smallLayerAmount`: the same, for layers up to `smallLayerSize` cells per side.
- `twoLayerPitShare`: the share of pitfalls that two-layer mazes get. 0.5 means half, and 0 means none.
- `pinsPerRun`: how many pins a straight hallway gets, by its length. Use all zeros to turn pins off.
- `pinLength`: how far pins stick out.
- `bumpChance`: the chance a long hallway gets a bump. 0 turns bumps off.
- `bumpMinRunLength`: how long a hallway must be to get a bump.
- `bumpSpeed`: how fast the ball must be going to roll over a bump.
- `bumpKeep`: how much of its speed the ball keeps going over a bump (1 = no slowdown, 0.5 = loses half). Lower makes bumps matter more.
- `pitsPerRun`: how many pitfalls a straight hallway normally gets, by its length.
- `pitPull`: how strongly a pitfall holds the ball. Change it in small steps: at 600 pits barely catch anything, at 750 it's hard to get out, and much above 800 it's impossible.
- `pitFadeTime` / `pitFadeTo`: how many seconds a caught ball takes to wear down the pull, and how much of the pull is left by then.
- `pitGrip`: how much a pitfall slows a ball that drops in. Higher catches faster balls.
- `powerUpTime`: how many seconds the Wrecking Ball lasts, for each maze size. This works in levels too.
- `powerUpTimePerStep` / `powerUpFreeSteps`: the extra seconds for each cell a power-up is away from the route, and how many cells don't count.
- `powerUpSpeed`: how much faster the ball picks up speed. 1 means no change.
- `crackWalls`: the most walls each power-up cracks in random mazes, for each maze size.
- `crackWallKeep`: how much of its speed the ball keeps when it breaks a wall. `crackFlyTime` is how long the sparks take to get there.
- `powerUpEase`: the share of their strength that bumps and pitfalls keep. 0.5 means half.
- `powerUpGlow` / `powerUpPulse`: how bright the glow is, and how often it pulses per second at the start and at the end.
- `powerUpsInNewShapes`: power-ups in triangle and circle mazes. Set it to `false` to leave them out.
- `powerUpsInRandomMazes`: set it to `true` to get power-ups in random square mazes as well. `powerUpCount` is how many, and `powerUpAnyLayer` set to `false` keeps them and their walls on layer 2.
- `layerColors`: the colors of each layer.

The settings a new player starts with are set by each `default` in `settings.js`.

Save the file, then refresh the browser (F5) to see the change.
