// Saffron Vale geography: one source of truth for terrain, minimap, big map,
// quest routing and the balance bot. Coordinates are world pixels; the vale is
// 6120 x 4420, crossed on foot in ~3 minutes or by lantern-cart in ~80 seconds.
// Places are authored on a 3600 x 2600 sketch, then scaled by K so landmarks
// sit far apart with real country between them.
const K = 1.7;
export const WORLD = { w: 3600 * K, h: 2600 * K };
export const START = { x: 620, y: 1880 };
export const CART_HOME = { x: 712, y: 1932 };

export const LANDMARKS = [
  { id: 'market', name: 'Brambleford Market', short: 'Market', x: 620, y: 1820, kind: 'market', color: '#e4572e',
    blurb: 'Where every lantern in the vale is lit.' },
  { id: 'mill', name: 'Sunwheel Mill', short: 'Sunwheel Mill', x: 1280, y: 1640, kind: 'mill', color: '#f2a541',
    blurb: 'Its sails turn even when the air is still.' },
  { id: 'harbor', name: 'Harbor of Lanterns', short: 'Harbor', x: 2820, y: 2020, kind: 'harbor', color: '#2e86ab',
    blurb: 'Boats come home by lantern-light, never by bell.' },
  { id: 'observatory', name: 'Mistfall Observatory', short: 'Observatory', x: 3080, y: 1180, kind: 'observatory', color: '#7b5ea7',
    blurb: 'They chart the stars the mist allows.' },
  { id: 'falls', name: 'Glasswater Falls', short: 'Glasswater Falls', x: 2620, y: 560, kind: 'falls', color: '#3fa7a0',
    blurb: 'The river pours through a window of stone.' },
  { id: 'clock', name: 'Clocktower of Pell', short: 'Clocktower', x: 1780, y: 920, kind: 'clock', color: '#c94f6d',
    blurb: 'Pell built it to argue with the sun. It lost.' },
  { id: 'shrine', name: 'Emberwood Shrine', short: 'Emberwood Shrine', x: 880, y: 560, kind: 'shrine', color: '#d1495b',
    blurb: 'Six lanterns here wake the whole valley.' },
];
// Delivery order tours the vale in one great loop: south road, coast, east
// hills, the falls, the clock town, then west through the pines to the shrine.
export const QUEST_ORDER = ['mill', 'harbor', 'observatory', 'falls', 'clock', 'shrine'];
export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Road network (polylines). The dotted quest route follows these waypoints.
export const ROADS = [
  [[620, 1880], [900, 1800], [1120, 1700], [1280, 1640], [1620, 1720], [1980, 1800], [2320, 1900], [2620, 1980], [2820, 2020]],
  [[2820, 2020], [2960, 1740], [3020, 1460], [3080, 1180], [2980, 900], [2820, 700], [2620, 560]],
  [[2620, 560], [2320, 640], [2050, 780], [1780, 920], [1460, 820], [1160, 700], [880, 560]],
  [[620, 1880], [700, 1500], [760, 1120], [820, 820], [880, 560]],
  [[1280, 1640], [1400, 1320], [1580, 1080], [1780, 920]],
  [[1780, 920], [1960, 1260], [2180, 1560], [2320, 1900]],
  [[620, 1880], [420, 2100], [360, 2320]],
  [[3080, 1180], [3300, 1080], [3420, 900]],
];
// Waypoint chain the route line walks for each quest leg (from -> to).
export const LEG_ROUTES = {
  'market>mill': [[620, 1880], [900, 1800], [1120, 1700], [1280, 1640]],
  'mill>harbor': [[1280, 1640], [1620, 1720], [1980, 1800], [2320, 1900], [2620, 1980], [2820, 2020]],
  'harbor>observatory': [[2820, 2020], [2960, 1740], [3020, 1460], [3080, 1180]],
  'observatory>falls': [[3080, 1180], [2980, 900], [2820, 700], [2620, 560]],
  'falls>clock': [[2620, 560], [2320, 640], [2050, 780], [1780, 920]],
  'clock>shrine': [[1780, 920], [1460, 820], [1160, 700], [880, 560]],
};

export const RIVER = [[2620, 500], [2480, 820], [2280, 1120], [2140, 1420], [2260, 1720], [2520, 1980], [2820, 2140], [3100, 2280]];
export const LAKE = { x: 2700, y: 470, rx: 430, ry: 210 };
export const SEA = { x: 3300, y: 2380, rx: 760, ry: 460 };
export const BRIDGES = [{ x: 2260, y: 1720, a: 0.18 }, { x: 2140, y: 1420, a: -0.55 }, { x: 2480, y: 820, a: 0.75 }];

export const FIELDS = [
  { x: 980, y: 2050, w: 520, h: 300, c: '#d9b45b' }, { x: 1560, y: 1980, w: 560, h: 320, c: '#b7c25e' },
  { x: 1080, y: 1180, w: 480, h: 300, c: '#cbb26a' }, { x: 2050, y: 1080, w: 420, h: 280, c: '#a8bf6a' },
  { x: 420, y: 1320, w: 380, h: 320, c: '#c9a86a' }, { x: 2380, y: 1480, w: 380, h: 260, c: '#d9b45b' },
];
export const FORESTS = [
  { x: 760, y: 620, r: 430 }, { x: 420, y: 820, r: 300 }, { x: 1250, y: 480, r: 300 },
  { x: 3220, y: 760, r: 320 }, { x: 1760, y: 1420, r: 240 }, { x: 520, y: 2280, r: 280 },
  { x: 2380, y: 320, r: 260 }, { x: 3320, y: 1560, r: 260 },
];
export const MOUNTAINS = [
  [180, 210], [520, 150], [900, 190], [1300, 140], [1700, 180], [2100, 140], [3050, 180], [3400, 240],
  [120, 560], [3480, 560], [1620, 330], [1980, 350],
];

// Apply the world scale to every authored coordinate above.
const sp = ([x, y]) => [x * K, y * K];
START.x *= K; START.y *= K; CART_HOME.x *= K; CART_HOME.y *= K;
for (const l of LANDMARKS) { l.x *= K; l.y *= K; }
for (let i = 0; i < ROADS.length; i++) ROADS[i] = ROADS[i].map(sp);
for (const key of Object.keys(LEG_ROUTES)) LEG_ROUTES[key] = LEG_ROUTES[key].map(sp);
for (let i = 0; i < RIVER.length; i++) RIVER[i] = sp(RIVER[i]);
for (const w of [LAKE, SEA]) { w.x *= K; w.y *= K; w.rx *= K; w.ry *= K; }
for (const b of BRIDGES) { b.x *= K; b.y *= K; }
for (const f of FIELDS) { f.x *= K; f.y *= K; f.w *= K; f.h *= K; }
for (const f of FORESTS) { f.x *= K; f.y *= K; f.r *= K; }
for (let i = 0; i < MOUNTAINS.length; i++) MOUNTAINS[i] = sp(MOUNTAINS[i]);

export const HOUSES = [];
function village(rawCx, rawCy, n, seed) {
  const cx = rawCx * K, cy = rawCy * K;
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = 90 + rnd() * 230;
    HOUSES.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.72, hue: rnd(), s: 0.8 + rnd() * 0.5 });
  }
}
village(620, 1860, 11, 12345); village(1780, 960, 13, 6789); village(2820, 2040, 9, 24680);
village(1280, 1680, 5, 13579); village(880, 600, 4, 97531);

export const SHARDS = [
  [760, 1560], [1040, 1900], [1480, 1480], [1860, 1960], [2200, 1640], [2560, 1820],
  [2960, 1560], [3220, 980], [2900, 820], [2380, 760], [1960, 700], [1500, 620],
  [1080, 860], [640, 1020], [440, 1960], [3180, 2260],
].map(([x, y], i) => ({ id: i, x, y }));

export const BELLS = [
  { x: 420, y: 1080, name: 'West Bell' }, { x: 1640, y: 520, name: 'High Bell' },
  { x: 3360, y: 900, name: 'East Bell' }, { x: 2380, y: 2240, name: 'South Bell' },
  { x: 1180, y: 2260, name: 'Field Bell' },
];

export const FOLK = [
  { name: 'Maren', x: 700, y: 1760, c: '#c94f6d', line: 'Six lanterns before dusk, courier!' },
  { name: 'Old Pell', x: 1860, y: 1010, c: '#5b7c99', line: 'My clock says hurry. It always does.' },
  { name: 'Suki', x: 2740, y: 1940, c: '#2e86ab', line: 'The harbor glows when you pass.' },
  { name: 'Fen', x: 1200, y: 1560, c: '#7a9e43', line: 'Cart is faster on the road, friend.' },
  { name: 'Ivo', x: 3000, y: 1100, c: '#7b5ea7', line: 'Ring the vista bells. Trust me.' },
  { name: 'Wren', x: 960, y: 660, c: '#d1495b', line: 'The shrine is waiting for dawn.' },
];

for (const s of SHARDS) { s.x *= K; s.y *= K; }
for (const b of BELLS) { b.x *= K; b.y *= K; }
for (const f of FOLK) { f.x *= K; f.y *= K; }

export function routeLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return total;
}
export function questRoute(fromId, toId) {
  return LEG_ROUTES[`${fromId}>${toId}`] ?? null;
}
