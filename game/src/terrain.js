// Terrain painting: the whole vale is prerendered once at half scale, and the
// same geography paints the minimap and the parchment big map, so map and
// world always match. Scatter (trees, rocks) is seeded and avoids the roads.
import { WORLD, ROADS, RIVER, LAKE, SEA, BRIDGES, FIELDS, FORESTS, MOUNTAINS, LANDMARKS } from './world-data.js';

export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) for (let i = 1; i < road.length; i++) {
    const [ax, ay] = road[i - 1], [bx, by] = road[i];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}
export const TREES = (() => {
  const rnd = seeded(20261224), out = [];
  for (const f of FORESTS) {
    const n = Math.floor(f.r * 0.34);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * f.r;
      const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d * 0.8;
      if (x < 40 || y < 40 || x > WORLD.w - 40 || y > WORLD.h - 40) continue;
      if (distToRoads(x, y) < 118) continue;
      if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 205)) continue;
      out.push({ x, y, s: 0.75 + rnd() * 0.8, pine: rnd() < 0.55, tone: rnd() });
    }
  }
  for (let i = 0; i < 130; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    if (distToRoads(x, y) < 80) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 140)) continue;
    out.push({ x, y, s: 0.7 + rnd() * 0.7, pine: rnd() < 0.3, tone: rnd() });
  }
  return out.sort((a, b) => a.y - b.y);
})();
export const ROCKS = (() => {
  const rnd = seeded(777), out = [];
  for (let i = 0; i < 90; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    if (distToRoads(x, y) > 70) out.push({ x, y, s: 0.6 + rnd(), a: rnd() * 3 });
  }
  return out;
})();

function strokePath(g, pts, width, color, dash = null) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.setLineDash(dash ?? []);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  }
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  g.stroke(); g.setLineDash([]);
}
function paintGeography(g, parchment) {
  const rnd = seeded(4242);
  const grad = g.createLinearGradient(0, 0, 0, WORLD.h);
  if (parchment) { grad.addColorStop(0, '#e8d5a8'); grad.addColorStop(1, '#dcc491'); }
  else { grad.addColorStop(0, '#7fae56'); grad.addColorStop(0.55, '#8fba5e'); grad.addColorStop(1, '#a4c169'); }
  g.fillStyle = grad; g.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 260; i++) { // meadow mottling
    g.fillStyle = parchment ? 'rgba(160,120,60,0.08)' : (rnd() < 0.5 ? 'rgba(90,140,60,0.16)' : 'rgba(190,215,120,0.14)');
    g.beginPath(); g.ellipse(rnd() * WORLD.w, rnd() * WORLD.h, 60 + rnd() * 190, 40 + rnd() * 110, rnd() * 3, 0, 7); g.fill();
  }
  for (const f of FIELDS) {
    g.fillStyle = parchment ? '#d8b96e' : f.c;
    g.beginPath(); g.roundRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h, 26); g.fill();
    g.strokeStyle = parchment ? 'rgba(140,100,40,.35)' : 'rgba(120,95,40,.18)'; g.lineWidth = 7;
    for (let x = f.x - f.w / 2 + 24; x < f.x + f.w / 2 - 10; x += 52) {
      g.beginPath(); g.moveTo(x, f.y - f.h / 2 + 14); g.lineTo(x + 16, f.y + f.h / 2 - 14); g.stroke();
    }
  }
  for (const f of FORESTS) {
    g.fillStyle = parchment ? 'rgba(90,130,70,.35)' : 'rgba(62,110,58,.4)';
    g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r * 0.8, 0, 0, 7); g.fill();
  }
  // Water: sea, lake, river with sandy banks.
  const water = parchment ? '#7fb3b0' : '#3d8fa8', deep = parchment ? '#5f979e' : '#2c6e8c';
  for (const w of [SEA, LAKE]) {
    g.fillStyle = parchment ? '#e3cd96' : '#e6d29a';
    g.beginPath(); g.ellipse(w.x, w.y, w.rx + 34, w.ry + 30, 0, 0, 7); g.fill();
    const wg = g.createRadialGradient(w.x - 80, w.y - 60, 60, w.x, w.y, w.rx);
    wg.addColorStop(0, water); wg.addColorStop(1, deep);
    g.fillStyle = wg; g.beginPath(); g.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, 7); g.fill();
  }
  strokePath(g, RIVER, 96, parchment ? '#e3cd96' : '#e0cb92');
  strokePath(g, RIVER, 72, water);
  strokePath(g, RIVER, 34, parchment ? '#93c2bd' : '#57a8bf');
  // Roads over the land, bridges over the river.
  for (const road of ROADS) strokePath(g, road, 54, parchment ? '#c9a86a' : '#c8a468');
  for (const road of ROADS) strokePath(g, road, 42, parchment ? '#e0c188' : '#dec08a');
  for (const road of ROADS) strokePath(g, road, 5, parchment ? 'rgba(120,85,40,.65)' : 'rgba(255,246,220,.75)', [26, 30]);
  for (const b of BRIDGES) {
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    g.fillStyle = '#8a5a34'; g.fillRect(-78, -30, 156, 60);
    g.fillStyle = '#a06a3e';
    for (let x = -72; x < 72; x += 18) g.fillRect(x, -30, 12, 60);
    g.fillStyle = '#6e4525'; g.fillRect(-78, -36, 156, 9); g.fillRect(-78, 27, 156, 9);
    g.restore();
  }
  for (const l of LANDMARKS) { // plaza under each landmark
    g.fillStyle = parchment ? 'rgba(201,168,106,.8)' : 'rgba(222,192,138,.9)';
    g.beginPath(); g.ellipse(l.x, l.y + 26, 118, 62, 0, 0, 7); g.fill();
    g.strokeStyle = parchment ? 'rgba(120,85,40,.6)' : 'rgba(150,110,60,.55)'; g.lineWidth = 5;
    g.beginPath(); g.ellipse(l.x, l.y + 26, 118, 62, 0, 0, 7); g.stroke();
  }
  if (!parchment) {
    for (let i = 0; i < 900; i++) { // flower flecks
      const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
      g.fillStyle = ['#fff3b0', '#ffb7c5', '#ffffff', '#ffd166'][Math.floor(rnd() * 4)];
      g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
    }
  }
}
function paintMountains(g, parchment) {
  for (const [x, y] of MOUNTAINS) {
    const w = 300, h = 230;
    g.fillStyle = parchment ? '#b09a72' : '#7d8b99';
    g.beginPath(); g.moveTo(x - w / 2, y + h / 2); g.lineTo(x, y - h / 2); g.lineTo(x + w / 2, y + h / 2); g.closePath(); g.fill();
    g.fillStyle = parchment ? '#97835f' : '#66788a';
    g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + w / 2, y + h / 2); g.lineTo(x + 30, y + h / 2); g.closePath(); g.fill();
    g.fillStyle = '#f4f8fb';
    g.beginPath(); g.moveTo(x - 52, y - h / 2 + 58); g.lineTo(x, y - h / 2); g.lineTo(x + 52, y - h / 2 + 58);
    g.lineTo(x + 20, y - h / 2 + 44); g.lineTo(x, y - h / 2 + 62); g.lineTo(x - 22, y - h / 2 + 42); g.closePath(); g.fill();
  }
}

let terrainCanvas = null, mapCanvas = null;
export function terrainImage() {
  if (terrainCanvas) return terrainCanvas;
  terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = WORLD.w / 2; terrainCanvas.height = WORLD.h / 2;
  const g = terrainCanvas.getContext('2d');
  g.scale(0.5, 0.5);
  paintGeography(g, false); paintMountains(g, false);
  return terrainCanvas;
}
export function parchmentMap() {
  if (mapCanvas) return mapCanvas;
  mapCanvas = document.createElement('canvas');
  mapCanvas.width = WORLD.w / 3; mapCanvas.height = WORLD.h / 3;
  const g = mapCanvas.getContext('2d');
  g.scale(1 / 3, 1 / 3);
  paintGeography(g, true); paintMountains(g, true);
  const rnd = seeded(99);
  g.fillStyle = 'rgba(70,110,60,.75)';
  for (const t of TREES) if (rnd() < 0.5) { g.beginPath(); g.arc(t.x, t.y, 17, 0, 7); g.fill(); }
  return mapCanvas;
}
export function inWater(x, y) {
  const inEllipse = (w) => ((x - w.x) / w.rx) ** 2 + ((y - w.y) / w.ry) ** 2 < 0.92;
  if (inEllipse(LAKE) || inEllipse(SEA)) return true;
  for (let i = 1; i < RIVER.length; i++) {
    const [ax, ay] = RIVER[i - 1], [bx, by] = RIVER[i];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < 34) {
      if (BRIDGES.some((b) => Math.hypot(b.x - x, b.y - y) < 92)) return false;
      return true;
    }
  }
  return false;
}
export const onRoad = (x, y) => distToRoads(x, y) < 34;
