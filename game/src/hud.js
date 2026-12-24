// HUD, minimap, parchment big map, title and end screens. The minimap and
// big map paint the same geography as the world, with the dotted quest route,
// labelled landmarks and a player arrow — the map always matches the vale.
import { WORLD, LANDMARKS, QUEST_ORDER, landmarkById, questRoute } from './world-data.js';
import { parchmentMap } from './terrain.js';

export const VIEW = { w: 1280, h: 720 };
const INK = '#2e2419', PAPER = 'rgba(250,240,214,0.94)';

export function panel(g, x, y, w, h, r = 16) {
  g.fillStyle = PAPER; g.strokeStyle = 'rgba(90,64,36,0.85)'; g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(160,120,64,0.5)'; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(x + 5, y + 5, w - 10, h - 10, r - 4); g.stroke();
}
function text(g, s, x, y, size, color = INK, align = 'left', bold = true) {
  g.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
  g.fillText(s, x, y);
}
export function currentLeg(state) {
  if (state.questIdx >= QUEST_ORDER.length) return null;
  const to = QUEST_ORDER[state.questIdx];
  const from = state.questIdx === 0 ? 'market' : QUEST_ORDER[state.questIdx - 1];
  return { from, to, target: landmarkById(to), route: questRoute(from, to) };
}
function drawRouteOnMap(g, state, ox, oy, scale, width) {
  const leg = currentLeg(state);
  if (!leg?.route) return;
  g.strokeStyle = '#d1495b'; g.lineWidth = width; g.lineCap = 'round';
  g.setLineDash([2, width * 2.6]);
  g.beginPath();
  g.moveTo(ox + state.player.x * scale, oy + state.player.y * scale);
  // Join the road at the nearest route waypoint, then follow it to the goal.
  let nearest = 0, best = 1e18;
  leg.route.forEach(([x, y], i) => {
    const d = Math.hypot(x - state.player.x, y - state.player.y);
    if (d < best) { best = d; nearest = i; }
  });
  for (let i = nearest; i < leg.route.length; i++) g.lineTo(ox + leg.route[i][0] * scale, oy + leg.route[i][1] * scale);
  g.stroke(); g.setLineDash([]);
  const tx = ox + leg.target.x * scale, ty = oy + leg.target.y * scale;
  const pulse = 1 + Math.sin(state.time * 4) * 0.18;
  g.fillStyle = '#ffd166'; g.strokeStyle = '#8a5a1e'; g.lineWidth = 2;
  g.beginPath(); g.arc(tx, ty - 14 * pulse, 11 * pulse, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#8a5a1e';
  g.beginPath(); g.moveTo(tx - 7, ty - 6); g.lineTo(tx + 7, ty - 6); g.lineTo(tx, ty + 5); g.closePath(); g.fill();
  text(g, '!', tx, ty - 14 * pulse, 15, '#7a3b2e', 'center');
}
function drawLandmarkPins(g, state, ox, oy, scale, labelSize) {
  for (const l of LANDMARKS) {
    const x = ox + l.x * scale, y = oy + l.y * scale;
    const lit = state.delivered.has(l.id) || l.id === 'market';
    g.fillStyle = lit ? '#ffd166' : l.color;
    g.strokeStyle = 'rgba(46,36,25,0.9)'; g.lineWidth = 1.8;
    g.beginPath(); g.arc(x, y, labelSize * 0.42, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff8e6';
    g.beginPath(); g.arc(x, y, labelSize * 0.16, 0, 7); g.fill();
    if (labelSize > 0) {
      g.font = `bold ${labelSize}px Georgia, serif`;
      const w = g.measureText(l.short).width + 12;
      g.fillStyle = 'rgba(250,240,214,0.88)';
      g.beginPath(); g.roundRect(x - w / 2, y + labelSize * 0.5, w, labelSize * 1.35, 7); g.fill();
      text(g, l.short, x, y + labelSize * 1.18, labelSize, INK, 'center');
    }
  }
}
function drawPlayerArrow(g, state, ox, oy, scale, size) {
  const x = ox + state.player.x * scale, y = oy + state.player.y * scale;
  g.save(); g.translate(x, y); g.rotate(state.player.angle);
  g.fillStyle = '#e4572e'; g.strokeStyle = '#fff8e6'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(size, 0); g.lineTo(-size * 0.75, size * 0.62); g.lineTo(-size * 0.35, 0); g.lineTo(-size * 0.75, -size * 0.62);
  g.closePath(); g.fill(); g.stroke();
  g.restore();
}
export function drawMinimap(g, state) {
  const x = 940, y = 16, w = 324, h = 238;
  panel(g, x - 6, y - 6, w + 12, h + 12, 18);
  g.save();
  g.beginPath(); g.roundRect(x, y, w, h, 12); g.clip();
  g.drawImage(parchmentMap(), x, y, w, h);
  const scale = w / WORLD.w;
  drawRouteOnMap(g, state, x, y, scale, 4.5);
  drawLandmarkPins(g, state, x, y, scale, 0);
  if (state.waypoint) {
    g.strokeStyle = '#7b5ea7'; g.lineWidth = 3;
    const wx = x + state.waypoint.x * scale, wy = y + state.waypoint.y * scale;
    g.beginPath(); g.moveTo(wx - 8, wy - 8); g.lineTo(wx + 8, wy + 8); g.moveTo(wx + 8, wy - 8); g.lineTo(wx - 8, wy + 8); g.stroke();
  }
  drawPlayerArrow(g, state, x, y, scale, 13);
  g.restore();
  text(g, 'SAFFRON VALE', x + 12, y + 18, 15, '#5a4024');
  text(g, 'M — big map', x + w - 12, y + h - 14, 13.5, '#5a4024', 'right', false);
  const leg = currentLeg(state);
  if (leg) {
    const dist = Math.round(Math.hypot(leg.target.x - state.player.x, leg.target.y - state.player.y) / 10);
    g.fillStyle = 'rgba(38,30,22,0.78)';
    g.beginPath(); g.roundRect(x + w / 2 - 118, y + h + 12, 236, 30, 15); g.fill();
    text(g, `➤ ${leg.target.short} · ${dist} m`, x + w / 2, y + h + 28, 17, '#fff8e6', 'center');
  }
}
export function drawBigMap(g, state) {
  g.fillStyle = 'rgba(24,20,14,0.66)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 838, h = w * WORLD.h / WORLD.w, x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2 - 14;
  panel(g, x - 16, y - 16, w + 32, h + 76, 22);
  g.save();
  g.beginPath(); g.roundRect(x, y, w, h, 14); g.clip();
  g.drawImage(parchmentMap(), x, y, w, h);
  const scale = w / WORLD.w;
  drawRouteOnMap(g, state, x, y, scale, 7);
  drawLandmarkPins(g, state, x, y, scale, 17);
  drawPlayerArrow(g, state, x, y, scale, 20);
  g.restore();
  text(g, '✦  SAFFRON VALE  ✦', VIEW.w / 2, y + h + 26, 26, INK, 'center');
  text(g, 'Click the map to set a waypoint · M to close', VIEW.w / 2, y + h + 52, 16, '#6b543a', 'center', false);
  // Compass rose
  const cx = x + w - 44, cy = y + 60;
  g.strokeStyle = '#8a6a3e'; g.lineWidth = 2;
  g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.stroke();
  g.fillStyle = '#d1495b';
  g.beginPath(); g.moveTo(cx, cy - 30); g.lineTo(cx + 8, cy); g.lineTo(cx - 8, cy); g.closePath(); g.fill();
  text(g, 'N', cx, cy - 42, 18, INK, 'center');
  return { x, y, w, h, scale };
}
export function drawQuestCard(g, state) {
  const leg = currentLeg(state);
  panel(g, 16, 16, 392, leg ? 118 : 92, 18);
  text(g, '🏮 THE LANTERN ROAD', 36, 42, 19, '#a63d40');
  if (leg) {
    text(g, `Deliver the dawn-lantern to`, 36, 70, 17.5, INK, 'left', false);
    text(g, `${leg.target.name}`, 36, 96, 22, INK);
    for (let i = 0; i < QUEST_ORDER.length; i++) {
      const done = i < state.questIdx, now = i === state.questIdx;
      g.fillStyle = done ? '#f2a541' : now ? '#d1495b' : 'rgba(120,95,60,0.35)';
      g.beginPath(); g.arc(330 + (i % 3) * 26, 52 + Math.floor(i / 3) * 30, now ? 10 : 8, 0, 7); g.fill();
      if (done) text(g, '✓', 330 + (i % 3) * 26, 52 + Math.floor(i / 3) * 30, 12, '#fff8e6', 'center');
    }
  } else {
    text(g, 'All six lanterns are lit. The vale glows!', 36, 72, 17.5, INK, 'left', false);
  }
}
export function drawTopBar(g, state) {
  const mins = Math.max(0, Math.floor(state.dusk / 60)), secs = Math.max(0, Math.floor(state.dusk % 60));
  panel(g, 430, 16, 470, 54, 27);
  const urgent = state.dusk < 45 && state.mode === 'play';
  text(g, `🌇 Dusk ${mins}:${String(secs).padStart(2, '0')}`, 472, 43, 21, urgent ? '#c0392b' : INK);
  text(g, `🪙 ${state.coins}`, 640, 43, 21, INK, 'center');
  text(g, `◆ ${state.shards.size}/16`, 738, 43, 21, '#2c6e8c', 'center');
  text(g, `🔔 ${state.bells.size}/5`, 848, 43, 21, INK, 'center');
  // Stamina / gallop bar
  panel(g, 16, VIEW.h - 58, 252, 42, 21);
  text(g, state.player.inCart ? '🐴 Moss' : '👟 Stamina', 34, VIEW.h - 37, 16, INK);
  g.fillStyle = 'rgba(120,95,60,0.3)';
  g.beginPath(); g.roundRect(128, VIEW.h - 46, 118, 17, 8); g.fill();
  g.fillStyle = state.stamina > 0.25 ? '#7a9e43' : '#d1495b';
  g.beginPath(); g.roundRect(128, VIEW.h - 46, 118 * Math.max(0, state.stamina), 17, 8); g.fill();
  const kmh = Math.round(Math.abs(state.player.speed) / 10);
  text(g, `${kmh} km/h`, 292, VIEW.h - 37, 16, '#fff8e6');
}
export function drawPrompt(g, state) {
  if (!state.prompt) return;
  g.font = 'bold 20px Georgia, serif';
  const w = g.measureText(state.prompt).width + 44;
  const x = (VIEW.w - w) / 2, y = VIEW.h - 104;
  g.fillStyle = 'rgba(38,30,22,0.82)';
  g.beginPath(); g.roundRect(x, y, w, 46, 23); g.fill();
  g.strokeStyle = 'rgba(255,209,102,0.8)'; g.lineWidth = 2; g.stroke();
  text(g, state.prompt, VIEW.w / 2, y + 24, 20, '#fff8e6', 'center');
}
export function drawBanner(g, state) {
  if (!state.banner || state.time > state.banner.until) return;
  const left = state.banner.until - state.time;
  const a = Math.min(1, left / 0.5, (state.banner.span - left) / 0.35);
  g.save(); g.globalAlpha = Math.max(0, a);
  panel(g, VIEW.w / 2 - 330, 96, 660, 104, 20);
  text(g, state.banner.title, VIEW.w / 2, 132, 31, '#a63d40', 'center');
  text(g, state.banner.sub, VIEW.w / 2, 168, 18.5, INK, 'center', false);
  g.restore();
}
export function drawTitle(g, state) {
  g.fillStyle = 'rgba(26,32,24,0.34)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(g, 54, 74, 560, 572, 26);
  text(g, 'SAFFRON VALE', 334, 150, 58, '#a63d40', 'center');
  text(g, '— The Lantern Road —', 334, 198, 27, '#8a5a1e', 'center');
  const lines = [
    'Dusk is coming. Six landmarks wait for',
    'their dawn-lantern, and you are the courier.',
    '',
    '🏮  Follow the dotted route on the map',
    '🐴  Press E to ride the lantern-cart (fast!)',
    '👟  Or run on foot — Shift to sprint',
    '◆  Glowshards & vista bells are worth coins',
    '🗺  M opens the big map · click sets a waypoint',
  ];
  lines.forEach((s, i) => text(g, s, 334, 248 + i * 33, 19.5, INK, 'center', i > 2));
  const pulse = 1 + Math.sin(state.time * 3.2) * 0.03;
  g.save(); g.translate(334, 566); g.scale(pulse, pulse);
  g.fillStyle = '#d1495b'; g.strokeStyle = '#7a2e35'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(-168, -30, 336, 60, 30); g.fill(); g.stroke();
  text(g, '▶  RIDE AT DAWN  (Enter)', 0, 2, 23, '#fff8e6', 'center');
  g.restore();
}
export function drawEnd(g, state) {
  g.fillStyle = 'rgba(24,20,26,0.55)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(g, VIEW.w / 2 - 320, 120, 640, 470, 26);
  const won = state.mode === 'won';
  text(g, won ? '🌅 THE VALE GLOWS!' : '🌙 DUSK FELL FIRST', VIEW.w / 2, 190, 40, won ? '#a63d40' : '#4a4a6b', 'center');
  text(g, won ? 'All six lanterns lit — dawn comes early to Saffron Vale.'
             : `${state.delivered.size} of 6 lanterns lit. The cart is faster on roads — try again!`,
       VIEW.w / 2, 238, 18.5, INK, 'center', false);
  const rows = [
    ['Lanterns delivered', `${state.delivered.size} / 6`],
    ['Coins earned', `${state.coins} 🪙`],
    ['Glowshards found', `${state.shards.size} / 16`],
    ['Vista bells rung', `${state.bells.size} / 5`],
    ['Time to spare', `${Math.max(0, Math.round(state.dusk))} s`],
    ['Score', `${state.score}`],
  ];
  rows.forEach(([k, v], i) => {
    text(g, k, VIEW.w / 2 - 210, 300 + i * 40, 20, INK, 'left', false);
    text(g, v, VIEW.w / 2 + 210, 300 + i * 40, 20, INK, 'right');
  });
  const stars = won ? (state.score > 1400 ? 3 : state.score > 1000 ? 2 : 1) : 0;
  text(g, '★'.repeat(stars) + '☆'.repeat(3 - stars), VIEW.w / 2, 548, 36, '#f2a541', 'center');
  text(g, 'Press R to ride again', VIEW.w / 2, 596, 18, '#6b543a', 'center', false);
}
export function drawPaused(g) {
  g.fillStyle = 'rgba(24,20,14,0.5)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(g, VIEW.w / 2 - 190, 280, 380, 150, 22);
  text(g, '⏸ Paused', VIEW.w / 2, 332, 34, INK, 'center');
  text(g, 'P to resume · R to restart', VIEW.w / 2, 380, 17, '#6b543a', 'center', false);
}
