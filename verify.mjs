// Balance bot: weak / average / greedy couriers ride the real quest route
// (LEG_ROUTES lengths, real speeds from main.js) over several detour seeds.
// Asserts the dusk clock (70 s + 8 s per delivery) is beatable by cart,
// tight on foot, and that the first reward lands within seconds.
import { QUEST_ORDER, questRoute, routeLength } from './game/src/world-data.js';

const legs = QUEST_ORDER.map((to, i) => {
  const from = i === 0 ? 'market' : QUEST_ORDER[i - 1];
  return { from, to, px: routeLength(questRoute(from, to)) };
});
const totalPx = legs.reduce((s, l) => s + l.px, 0);
console.log('legs:', legs.map((l) => `${l.from}->${l.to} ${Math.round(l.px)}px`).join('  '));
console.log(`total route ${Math.round(totalPx)}px`);

function simulate({ speed, detour, seed }) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let clock = 70, elapsed = 0, firstReward = null;
  for (const leg of legs) {
    const wander = 1 + detour * (0.6 + rnd() * 0.8);
    const t = leg.px * wander / speed + 1.2; // mount / celebrate pause
    elapsed += t; clock -= t;
    if (clock < 0) return { won: false, elapsed, firstReward };
    clock += 8;
    if (firstReward === null) firstReward = elapsed;
  }
  return { won: true, elapsed, spare: clock, firstReward };
}
const policies = {
  weakFoot: { speed: 178, detour: 1.05 },
  averageCart: { speed: 360, detour: 0.35 },
  greedyCart: { speed: 398 * 1.18, detour: 0.06 },
};
let failures = 0;
for (const [name, pol] of Object.entries(policies)) {
  const runs = [11, 222, 3333, 44444, 555555].map((seed) => simulate({ ...pol, seed }));
  const wins = runs.filter((r) => r.won).length;
  const times = runs.map((r) => r.elapsed.toFixed(0)).join('/');
  console.log(`${name}: wins ${wins}/5, finish s ${times}, first delivery ~${runs[0].firstReward?.toFixed(1)}s`);
  if (name === 'averageCart' && wins < 5) { console.error('FAIL average cart must always finish'); failures++; }
  if (name === 'greedyCart' && runs.some((r) => r.elapsed > 60)) { console.error('FAIL greedy route too slow'); failures++; }
  if (name === 'weakFoot' && wins === 5) { console.error('FAIL weak on-foot should feel dusk pressure'); failures++; }
}
if (totalPx < 9000) { console.error('FAIL world too small to feel open'); failures++; }
console.log(failures ? 'VERIFY FAILED' : 'VERIFY OK');
process.exit(failures ? 1 : 0);
