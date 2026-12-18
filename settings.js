// =============================================================================
// settings.js — the settings in the settings menu.
//
// SETTING_LIST describes each row of buttons. The rest of this file builds the
// rows and remembers what the player picked. The game reads the current
// choices from `settings`, for example settings.tiltMode.
// =============================================================================
'use strict';

// The maze shapes, with their sizes. A square's size is its cells per side, a triangle's its
// rows. `twoLayers` says which sizes also come with two layers. `picture` is the outline of
// its button (SVG, in a 48 × 48 box), and `color` fills it while it's picked. The ball in the
// picture sits in the middle of the shape: at `ballY` if given, otherwise in the middle of the box.
const SHAPES = {
  square: {
    name: 'Square', sizes: [4, 5, 6, 7, 8, 9, 10], twoLayers: (size) => size >= 5,
    picture: '<rect x="7" y="7" width="34" height="34" rx="4"/>', color: '#4a90e2',
  },
  triangle: {
    name: 'Triangle', sizes: [5, 6, 7, 8, 9, 10, 11], twoLayers: (size) => Boolean(TRIANGLE.layouts[size]),
    picture: '<path d="M24 5 L44 40 L4 40 Z" stroke-linejoin="round"/>', color: '#f5b83d',
    ballY: 28.3, // a triangle's middle is lower than the box's
  },
  circle: { // size: cells across, through the middle
    name: 'Circle', sizes: [5, 6, 7, 8, 9, 10, 11], twoLayers: (size) => Boolean(CIRCLE.layouts[size]),
    picture: '<circle cx="24" cy="24" r="19"/>', color: '#3cb371',
  },
};
const MAZE_SIZES = [...new Set(Object.values(SHAPES).flatMap((s) => s.sizes))].sort((a, b) => a - b);
const currentShape = () => SHAPES[settings.shape];

// An option's `about` text (if it has one) shows below the buttons while it's picked.
// needsNewGame: changing this setting means a paused game can't be resumed.
// addOn: an extra on/off button beside the others, which works with any of them.
const SETTING_LIST = [
  {
    id: 'shape', // shown as a row of pictures (see buildShapePicker)
    label: 'Shape',
    needsNewGame: true,
    options: Object.entries(SHAPES).map(([value, s]) => ({ value, text: s.name })),
    default: 'square',
  },
  {
    id: 'mazeSize', // cells per side, or rows for a triangle
    label: 'Maze size',
    needsNewGame: true,
    options: MAZE_SIZES.map((n) => ({ value: String(n), text: String(n) })),
    default: '10',
  },
  {
    id: 'layerCount', // 1 = a regular maze, 2 = a second maze underneath
    label: 'Layers',
    needsNewGame: true,
    options: [
      { value: '1', text: '1' },
      { value: '2', text: '2' },
    ],
    default: '2',
  },
  {
    id: 'obstacles', // how many there are: see obstacleAmount in game.js
    label: 'Obstacles',
    needsNewGame: true,
    options: [
      { value: 'easy', text: 'Easy' },
      { value: 'normal', text: 'Normal' },
      { value: 'hard', text: 'Hard' },
    ],
    default: 'normal',
  },
  {
    id: 'tiltMode', // see "Tilt modes" in game.js
    label: 'Tilt',
    options: [
      { value: 'hold', text: 'HOLD', about: 'Hold the arrow keys to tilt in that direction. The tilt resets on release.' },
      { value: 'tap', text: 'TAP', about: 'Tap the arrow keys to tilt. The tilt remains on release.' },
    ],
    default: 'hold',
    addOn: {
      id: 'shuffle', // mixes up the arrow keys, in either tilt mode
      text: 'SHUFFLE',
      about: 'tilt directions are randomized on restart and layer change.', // shows as "HOLD + tilt directions..."
      options: [{ value: 'off' }, { value: 'on' }],
      default: 'off',
    },
  },
];

// Layers used to be called levels, the tilt modes had other names, and SHUFFLE used to
// be a tilt mode of its own (it worked like HOLD). This moves anything saved the old way
// to the new one, so best times aren't lost. Safe to delete once everyone who played an
// old version has opened this one.
try {
  for (const [oldKey, newKey] of [
    ['tiltMaze.levelCount', 'tiltMaze.layerCount'],
    ['tiltMaze.best.levels.10x8', 'tiltMaze.best.layers.10x8'],
    ['tiltMaze.best.levels.10x8.stay', 'tiltMaze.best.layers.10x8.stay'],
  ]) {
    const saved = localStorage.getItem(oldKey);
    if (saved === null) continue;
    if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, saved);
    localStorage.removeItem(oldKey);
  }

  const newTiltNames = { return: 'hold', stay: 'tap', tipsy: 'shuffle' };
  const oldTilt = localStorage.getItem('tiltMaze.tiltMode');
  const savedTilt = newTiltNames[oldTilt] || oldTilt;
  if (savedTilt === 'shuffle') {
    localStorage.setItem('tiltMaze.tiltMode', 'hold');
    localStorage.setItem('tiltMaze.shuffle', 'on');
  } else if (savedTilt !== oldTilt) {
    localStorage.setItem('tiltMaze.tiltMode', savedTilt);
  }
  for (const oldKey of Object.keys(localStorage)) {
    const match = oldKey.match(/^(tiltMaze\.best\..*\.)(stay|tipsy)$/);
    if (!match) continue;
    const newKey = match[1] + newTiltNames[match[2]];
    if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, localStorage.getItem(oldKey));
    localStorage.removeItem(oldKey);
  }
} catch (e) { /* storage unavailable */ }

// The current choices, by id. Every value is text, so use Number() for sizes.
const settings = {};
for (const s of SETTING_LIST) {
  settings[s.id] = loadSetting(s);
  if (s.addOn) settings[s.addOn.id] = loadSetting(s.addOn);
}
fitToShape();

// Greys out the choices that don't go with the others. Returns the reason, or '' if the
// choice is fine.
//   - Each shape has its own sizes.
//   - The smallest sizes of each shape only come with one layer. So each of those choices
//     is greyed out while the other is picked.
function whyUnavailable(id, value) {
  const s = currentShape();
  if (id === 'mazeSize' && !s.sizes.includes(Number(value))) {
    const odd = s.sizes.every((n) => n % 2 === 1); // the circle: a goal cell in the middle
    return s.sizes.length === 1 ? s.name + ' mazes come in size ' + s.sizes[0]
      : s.name + ' mazes go from size ' + s.sizes[0] + ' to ' + s.sizes[s.sizes.length - 1] + (odd ? ', odd sizes only' : '');
  }
  if (id === 'layerCount' && value === '2' && !s.sizes.some(s.twoLayers)) return s.name + ' mazes have 1 layer';
  if (id === 'mazeSize' && settings.layerCount === '2' && !s.twoLayers(Number(value))) {
    return 'Size ' + value + ' only works with 1 layer';
  }
  if (id === 'layerCount' && value === '2' && !s.twoLayers(Number(settings.mazeSize))) {
    return '2 layers need a bigger maze than ' + settings.mazeSize;
  }
  return '';
}

// After switching shapes, the size and layers may not exist for the new one. Then this picks
// the nearest size there is, and the nearest one with two layers if two are picked.
function fitToShape() {
  const s = currentShape();
  const nearest = (sizes) => sizes.reduce((best, n) =>
    Math.abs(n - settings.mazeSize) < Math.abs(best - settings.mazeSize) ? n : best);
  if (!s.sizes.includes(Number(settings.mazeSize))) settings.mazeSize = String(nearest(s.sizes));
  if (settings.layerCount === '2' && !s.twoLayers(Number(settings.mazeSize))) {
    const withTwo = s.sizes.filter(s.twoLayers);
    if (withTwo.length > 0) settings.mazeSize = String(nearest(withTwo));
    else settings.layerCount = '1'; // this shape only has one layer
  }
  try {
    localStorage.setItem('tiltMaze.mazeSize', settings.mazeSize);
    localStorage.setItem('tiltMaze.layerCount', settings.layerCount);
  } catch (e) { /* storage unavailable */ }
}

function loadSetting(s) {
  try {
    const saved = localStorage.getItem('tiltMaze.' + s.id);
    if (s.options.some((o) => o.value === saved)) return saved;
  } catch (e) { /* storage unavailable */ }
  return s.default;
}

function changeSetting(id, value) {
  settings[id] = value;
  try { localStorage.setItem('tiltMaze.' + id, value); } catch (e) { /* storage unavailable */ }
  if (id === 'shape') fitToShape();
  updateChecked();
  updateAvailable();
  updateAbout();
}

// Some settings are on two screens (see the end of this file). This keeps them the same.
function updateChecked() {
  for (const input of document.querySelectorAll('input[data-setting]')) {
    input.checked = settings[input.dataset.setting] === input.value;
  }
}

// Shows the explanation of the picked option, for the settings that have them.
// With the add-on switched on, it's "<picked option> + <what the add-on does>".
function updateAbout() {
  for (const s of SETTING_LIST) {
    const about = document.getElementById('about-' + s.id);
    if (!about) continue;
    const picked = s.options.find((o) => o.value === settings[s.id]);
    const addOnIsOn = s.addOn && settings[s.addOn.id] === 'on';
    about.textContent = addOnIsOn ? picked.text + ' + ' + s.addOn.about : picked.about;
  }
}

// Greys out the choices that don't go with the others. Hovering over one says why.
function updateAvailable() {
  for (const input of document.querySelectorAll('input[data-setting]')) {
    const reason = whyUnavailable(input.dataset.setting, input.value);
    input.disabled = reason !== '';
    input.parentElement.title = reason;
  }
}

// The choices a maze is built from, as one piece of text. If it's the same as
// when the game started, that game can still be resumed.
function mazeSettingsKey() {
  return SETTING_LIST.filter((s) => s.needsNewGame).map((s) => s.id + '=' + settings[s.id]).join(' ');
}

// One button in a bar. type is 'radio' (pick one of the bar) or 'checkbox' (on/off).
// `group` is the screen it's on, so that the same setting on two screens doesn't get mixed up.
function buildSegment(type, group, id, value, text, onChange) {
  const segment = document.createElement('label');
  const input = document.createElement('input');
  input.type = type;
  input.name = group + '-' + id;
  input.dataset.setting = id;
  input.value = value;
  input.addEventListener('change', () => onChange(input));
  const span = document.createElement('span');
  span.textContent = text;
  segment.append(input, span);
  return segment;
}

function buildBar(...segments) {
  const bar = document.createElement('div');
  bar.className = 'segments';
  bar.style.flexGrow = segments.length; // so buttons in bars side by side are about equally wide
  bar.append(...segments);
  return bar;
}

// The current choices in words, such as "10 × 10 · 2 layers · Normal · HOLD + SHUFFLE", or
// "Triangle 10 · 2 layers · Normal · HOLD". Or just the last part, which is all the level selection
// needs to say.
function settingsText(short = false) {
  const text = (id) => SETTING_LIST.find((s) => s.id === id).options.find((o) => o.value === settings[id]).text;
  const square = settings.shape === 'square';
  const maze = [
    square ? settings.mazeSize + ' × ' + settings.mazeSize : currentShape().name + ' ' + settings.mazeSize,
    settings.layerCount === '1' ? '1 layer' : settings.layerCount + ' layers',
  ];
  return [
    ...(short ? [] : maze),
    text('obstacles'),
    text('tiltMode') + (settings.shuffle === 'on' ? ' + SHUFFLE' : ''),
  ].join(' · ');
}

// Each row is a group of radio buttons, styled as one segmented bar. An add-on gets a
// bar of its own beside it, to show that it can be combined with any of the others.
// `list` has the settings to show in this container.
function buildSettingRows(container, list) {
  for (const s of list) {
    if (s.id === 'shape') {
      container.append(buildShapePicker(container.id));
      continue;
    }
    const row = document.createElement('fieldset');
    row.className = 'setting';

    const label = document.createElement('legend');
    label.textContent = s.label;
    row.append(label);

    const bars = document.createElement('div');
    bars.className = 'bars';
    bars.append(buildBar(...s.options.map((o) =>
      buildSegment('radio', container.id, s.id, o.value, o.text, () => changeSetting(s.id, o.value)))));
    if (s.addOn) {
      const { id, text } = s.addOn;
      bars.append(buildBar(
        buildSegment('checkbox', container.id, id, 'on', text, (input) => changeSetting(id, input.checked ? 'on' : 'off'))));
    }

    const choices = document.createElement('div');
    choices.className = 'choices';
    choices.append(bars);
    if (s.options.some((o) => o.about)) {
      const about = document.createElement('p');
      about.className = 'about';
      about.id = 'about-' + s.id;
      about.setAttribute('aria-live', 'polite'); // screen readers read it out when it changes
      choices.append(about);
    }
    row.append(choices);
    container.append(row);
  }
}

// The shape setting: a picture of each shape, on top of the other settings. They are radio
// buttons like the others, so they work the same with mouse and keyboard. The picked shape is
// in color and glows, the others are grey (see style.css).
function buildShapePicker(group) {
  const row = document.createElement('fieldset');
  row.className = 'shape-picker';
  const label = document.createElement('legend');
  label.className = 'visually-hidden';
  label.textContent = 'Shape';
  row.append(label);
  for (const [value, s] of Object.entries(SHAPES)) {
    const segment = buildSegment('radio', group, 'shape', value, '', () => changeSetting('shape', value));
    segment.className = 'shape-choice';
    segment.style.setProperty('--shape-color', s.color);
    segment.querySelector('span').innerHTML =
      `<svg viewBox="0 0 48 48" aria-hidden="true">${s.picture}<circle cx="24" cy="${s.ballY || 24}" r="4.5" class="shape-ball"/></svg>` +
      `<span class="shape-name">${s.name}</span>`;
    row.append(segment);
  }
  return row;
}

// The settings menu has them all. The level selection only has the ones that each have
// their own set of levels.
buildSettingRows(document.getElementById('settings'), SETTING_LIST);
buildSettingRows(document.getElementById('level-settings'), SETTING_LIST.filter((s) => ['shape', 'mazeSize', 'layerCount'].includes(s.id)));
updateChecked();
updateAvailable();
updateAbout();
