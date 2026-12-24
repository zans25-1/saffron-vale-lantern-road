// Saffron Vale — The Lantern Road: game state, fixed-step simulation, quest
// chain, camera and world rendering. Deliver six dawn-lanterns around the
// vale loop before dusk, on foot or by lantern-cart, following the route.
import { WORLD, START, CART_HOME, LANDMARKS, QUEST_ORDER, SHARDS, BELLS, FOLK, HOUSES, landmarkById } from './world-data.js';
import { terrainImage, TREES, ROCKS, inWater, onRoad } from './terrain.js';
import { drawTree, drawRock, drawHouse, drawLandmark, drawCourier, drawCart, drawFolk, drawShard, drawBell, label, shadow } from './sprites.js';
import { bindInput, moveVector, sprinting, takePressed, pointer } from './input.js';
import { sfx, tickMusic, unlockAudio } from './audio.js';
import { VIEW, drawMinimap, drawBigMap, drawQuestCard, drawTopBar, drawPrompt, drawBanner, drawTitle, drawEnd, drawPaused, currentLeg } from './hud.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
bindInput(canvas);

const SPEEDS = { walk: 178, sprint: 272, cartRoad: 398, cartField: 282, wade: 92 };
let state;
function freshState() {
  return {
    mode: 'title', time: 0, dusk: 70, questIdx: 0,
    delivered: new Set(), coins: 0, shards: new Set(), bells: new Set(), score: 0,
    player: { x: START.x, y: START.y, angle: -0.4, speed: 0, inCart: false, facing: 1, walk: 0 },
    cart: { x: CART_HOME.x, y: CART_HOME.y, angle: -0.35 },
    cam: { x: START.x + 260, y: START.y - 160, zoom: 0.6 },
    stamina: 1, prompt: '', banner: null, waypoint: null, mapOpen: false, mapRect: null,
    particles: [], floats: [], stepTimer: 0, shake: 0, talk: null,
  };
}
state = freshState();

function banner(title, sub, span = 3.2) {
  state.banner = { title, sub, span, until: state.time + span };
}
function floatText(x, y, s, color = '#ffd166') {
  if (state.floats.length > 3) state.floats.shift();
  state.floats.push({ x, y, s, color, born: state.time });
}
function burst(x, y, n, colors, speed = 190, life = 0.9, grav = 130) {
  for (let i = 0; i < n && state.particles.length < 420; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70,
      born: state.time, life: life * (0.6 + Math.random() * 0.7), grav,
      color: colors[Math.floor(Math.random() * colors.length)], r: 2.5 + Math.random() * 3.5,
    });
  }
}
function fireworks(x, y) {
  for (let k = 0; k < 3; k++) {
    setTimeout(() => burst(x + (Math.random() - 0.5) * 260, y - 190 - Math.random() * 90, 42,
      ['#ffd166', '#ff8fa3', '#8ef0ff', '#b8f28e'], 240, 1.25, 90), k * 240);
  }
}
function startGame() {
  const keepTime = state.time;
  state = freshState();
  state.time = keepTime; state.mode = 'play';
  banner('🏮 Six lanterns before dusk!', 'E rides the lantern-cart beside you — follow the dotted route', 4);
  sfx.ui();
}
function deliver(leg) {
  state.delivered.add(leg.to);
  state.questIdx++;
  const bonus = 8;
  state.dusk += bonus; state.coins += 40;
  state.score += 150 + Math.round(state.dusk);
  fireworks(leg.target.x, leg.target.y);
  burst(leg.target.x, leg.target.y - 70, 36, ['#ffd166', '#fff3b0', '#f2a541'], 210, 1.1);
  floatText(leg.target.x, leg.target.y - 150, `+40 🪙  +${bonus}s`);
  state.shake = 5;
  if (state.questIdx >= QUEST_ORDER.length) {
    state.mode = 'won';
    state.score += Math.round(state.dusk) * 3 + state.coins;
    sfx.fanfare();
    for (let i = 0; i < 5; i++) setTimeout(() => fireworks(state.player.x, state.player.y), i * 350);
  } else {
    const next = landmarkById(QUEST_ORDER[state.questIdx]);
    banner(`🏮 ${leg.target.name} is lit!`, `Next lantern: ${next.name} — ${next.blurb}`);
    sfx.deliver();
  }
}
function nearestInteract() {
  const p = state.player;
  if (!p.inCart && Math.hypot(state.cart.x - p.x, state.cart.y - p.y) < 105) return { kind: 'cart', prompt: 'E — Ride the lantern-cart 🐴' };
  if (p.inCart) return { kind: 'dismount', prompt: 'E — Hop off the cart' };
  for (const b of BELLS) {
    if (!state.bells.has(b.name) && Math.hypot(b.x - p.x, b.y - p.y) < 92) return { kind: 'bell', bell: b, prompt: `E — Ring the ${b.name} 🔔 (+25 🪙)` };
  }
  return null;
}
function update(dt) {
  if (state.shotMode) { // posed screenshot: animate gently, never drain dusk
    state.time += dt * 0.2;
    state.particles = state.particles.filter((pt) => state.time - pt.born < pt.life);
    for (const pt of state.particles) { pt.x += pt.vx * dt * 0.2; pt.y += pt.vy * dt * 0.2; pt.vy += pt.grav * dt * 0.2; }
    if (state.banner) { state.banner.span = 30; state.banner.until = state.time + 15; }
    return;
  }
  state.time += dt;
  tickMusic(state.mode === 'play' || state.mode === 'title');
  // Particles & floats always animate (title screen stays alive).
  state.particles = state.particles.filter((pt) => state.time - pt.born < pt.life);
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += pt.grav * dt; }
  state.floats = state.floats.filter((f) => state.time - f.born < 1.6);
  state.shake = Math.max(0, state.shake - dt * 16);

  if (state.mode === 'title') {
    if (takePressed('confirm') || takePressed('interact') || pointer.clicked) { pointer.clicked = false; startGame(); }
    pointer.clicked = false;
    driftCamera(dt, START.x + 300, START.y - 190, 0.6);
    return;
  }
  if (state.mode === 'won' || state.mode === 'lost') {
    if (takePressed('restart') || takePressed('confirm')) startGame();
    pointer.clicked = false;
    driftCamera(dt, state.player.x, state.player.y - 40, 0.72);
    return;
  }
  if (takePressed('pause')) state.mode = state.mode === 'paused' ? 'play' : 'paused';
  if (state.mode === 'paused') { pointer.clicked = false; return; }
  if (takePressed('restart')) { startGame(); return; }
  if (takePressed('map')) { state.mapOpen = !state.mapOpen; sfx.ui(); }

  const p = state.player;
  if (pointer.clicked) {
    pointer.clicked = false;
    handleClick();
  }
  const move = moveVector();
  const moving = Math.hypot(move.x, move.y) > 0.05 && !state.mapOpen;
  const wantSprint = sprinting() && state.stamina > 0.03;
  let targetSpeed = 0;
  if (moving) {
    const targetAngle = Math.atan2(move.y, move.x);
    let da = targetAngle - p.angle;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    p.angle += da * Math.min(1, dt * (p.inCart ? 5.2 : 13));
    if (Math.abs(move.x) > 0.1) p.facing = Math.sign(move.x);
    if (p.inCart) targetSpeed = (onRoad(p.x, p.y) ? SPEEDS.cartRoad : SPEEDS.cartField) * (wantSprint ? 1.32 : 1);
    else if (inWater(p.x, p.y)) targetSpeed = SPEEDS.wade;
    else targetSpeed = wantSprint ? SPEEDS.sprint : SPEEDS.walk;
  }
  const accel = p.inCart ? 300 : 900;
  p.speed += Math.max(-accel * 1.6 * dt, Math.min(accel * dt, targetSpeed - p.speed));
  if (Math.abs(p.speed) < 2 && !moving) p.speed = 0;
  const nx = p.x + Math.cos(p.angle) * p.speed * dt;
  const ny = p.y + Math.sin(p.angle) * p.speed * dt;
  if (!(p.inCart && inWater(nx, ny))) { p.x = nx; p.y = ny; }
  else { p.speed *= 0.4; sfx.splash(); }
  p.x = Math.max(50, Math.min(WORLD.w - 50, p.x));
  p.y = Math.max(60, Math.min(WORLD.h - 40, p.y));
  if (p.inCart) { state.cart.x = p.x; state.cart.y = p.y; state.cart.angle = p.angle; }
  // Soft collision with houses & landmark cores.
  for (const h of [...HOUSES, ...LANDMARKS]) {
    const dx = p.x - h.x, dy = p.y - (h.y - 8), d = Math.hypot(dx, dy), min = h.kind ? 56 : 44;
    if (d > 0.01 && d < min) { p.x = h.x + dx / d * min; p.y = h.y - 8 + dy / d * min; }
  }
  // Stamina, footsteps, dust.
  const exerting = moving && wantSprint && Math.abs(p.speed) > 60;
  state.stamina = Math.max(0, Math.min(1, state.stamina + (exerting ? -dt * 0.24 : dt * 0.2)));
  if (Math.abs(p.speed) > 30) {
    p.walk += dt * Math.abs(p.speed) * 0.055;
    state.stepTimer -= dt * Math.abs(p.speed);
    if (state.stepTimer <= 0) {
      state.stepTimer = p.inCart ? 150 : 105;
      if (p.inCart) sfx.gallop(); else if (inWater(p.x, p.y)) sfx.splash(); else sfx.step(wantSprint);
      burst(p.x - Math.cos(p.angle) * 24, p.y + 8, p.inCart ? 4 : 2,
        inWater(p.x, p.y) ? ['#bfe9f2', '#ffffff'] : ['rgba(222,192,138,0.9)', 'rgba(190,215,120,0.9)'], 55, 0.55, -30);
    }
  }
  // Interact: cart, bells.
  const act = nearestInteract();
  state.prompt = state.mapOpen ? '' : (act?.prompt ?? '');
  if (takePressed('interact') && act && !state.mapOpen) {
    if (act.kind === 'cart') { p.inCart = true; p.x = state.cart.x; p.y = state.cart.y; p.angle = state.cart.angle; sfx.mount(); floatText(p.x, p.y - 90, '🐴 Moss is ready!'); }
    else if (act.kind === 'dismount') {
      p.inCart = false; p.speed = 0;
      p.x += Math.cos(p.angle + Math.PI / 2) * 56; p.y += Math.sin(p.angle + Math.PI / 2) * 56;
      sfx.mount();
    } else if (act.kind === 'bell') {
      state.bells.add(act.bell.name); state.coins += 25; state.score += 60; sfx.bell();
      burst(act.bell.x, act.bell.y - 90, 26, ['#ffd166', '#fff3b0'], 170, 1);
      floatText(act.bell.x, act.bell.y - 140, `🔔 ${act.bell.name} +25 🪙`);
      if (state.bells.size === 5) banner('🔔 All five vista bells!', 'The vale hums in harmony. +100 score', 3), state.score += 100;
    }
  }
  // Discoveries & delivery.
  for (const s of SHARDS) {
    if (!state.shards.has(s.id) && Math.hypot(s.x - p.x, s.y - p.y) < 58) {
      state.shards.add(s.id); state.coins += 10; state.dusk += 2; state.score += 30; sfx.shard();
      burst(s.x, s.y - 30, 20, ['#8ef0ff', '#ffffff', '#ffd166'], 160, 0.8);
      floatText(s.x, s.y - 80, '◆ Glowshard +10 🪙 +2s', '#8ef0ff');
    }
  }
  const leg = currentLeg(state);
  if (leg && Math.hypot(leg.target.x - p.x, leg.target.y - p.y) < 138) deliver(leg);
  // Folk chatter.
  state.talk = null;
  for (const f of FOLK) if (Math.hypot(f.x - p.x, f.y - p.y) < 150) state.talk = f;
  // Dusk clock.
  state.dusk -= dt;
  if (state.dusk <= 0 && state.mode === 'play') {
    state.mode = 'lost'; sfx.denied();
  }
  const zoom = p.inCart ? 0.6 : 0.76;
  driftCamera(dt, p.x + Math.cos(p.angle) * 90, p.y + Math.sin(p.angle) * 60 - 30, zoom);
}
function driftCamera(dt, tx, ty, zoom) {
  const k = 1 - Math.exp(-3.4 * dt);
  state.cam.x += (tx - state.cam.x) * k;
  state.cam.y += (ty - state.cam.y) * k;
  state.cam.zoom += (zoom - state.cam.zoom) * (1 - Math.exp(-2.2 * dt));
  const hw = VIEW.w / 2 / state.cam.zoom, hh = VIEW.h / 2 / state.cam.zoom;
  state.cam.x = Math.max(hw - 160, Math.min(WORLD.w - hw + 160, state.cam.x));
  state.cam.y = Math.max(hh - 120, Math.min(WORLD.h - hh + 120, state.cam.y));
}
function handleClick() {
  unlockAudio();
  if (state.mapOpen && state.mapRect) {
    const r = state.mapRect;
    if (pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) {
      state.waypoint = { x: (pointer.x - r.x) / r.scale, y: (pointer.y - r.y) / r.scale };
      sfx.ui();
    }
    return;
  }
  // Click minimap to set a waypoint; click the title button area handled by mode.
  if (pointer.x > 940 && pointer.y < 262) {
    state.waypoint = { x: (pointer.x - 940) / 324 * WORLD.w, y: (pointer.y - 16) / 238 * WORLD.h };
    sfx.ui();
  }
}

// ---------- Rendering ----------
function drawWorldRoute(g) {
  const leg = currentLeg(state);
  if (!leg?.route || state.mode === 'title') return;
  const pts = [[state.player.x, state.player.y]];
  let nearest = 0, best = 1e18;
  leg.route.forEach(([x, y], i) => {
    const d = Math.hypot(x - state.player.x, y - state.player.y);
    if (d < best) { best = d; nearest = i; }
  });
  for (let i = nearest; i < leg.route.length; i++) pts.push(leg.route[i]);
  g.strokeStyle = 'rgba(209,73,91,0.92)'; g.lineWidth = 9; g.lineCap = 'round';
  g.setLineDash([2, 34]); g.lineDashOffset = -state.time * 90;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke(); g.setLineDash([]);
  // Beacon pillar over the target landmark.
  const t = leg.target;
  const grad = g.createLinearGradient(0, t.y - 560, 0, t.y);
  grad.addColorStop(0, 'rgba(255,209,102,0)');
  grad.addColorStop(1, 'rgba(255,209,102,0.5)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(t.x - 34, t.y); g.lineTo(t.x - 13, t.y - 560); g.lineTo(t.x + 13, t.y - 560); g.lineTo(t.x + 34, t.y);
  g.closePath(); g.fill();
  const bob = Math.sin(state.time * 3) * 10;
  g.fillStyle = '#ffd166'; g.strokeStyle = '#8a5a1e'; g.lineWidth = 3;
  g.beginPath(); g.arc(t.x, t.y - 330 + bob, 27, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#7a3b2e'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('!', t.x, t.y - 328 + bob);
}
function render() {
  const { cam } = state;
  g.fillStyle = '#5d8a4a'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.save();
  const shX = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  const shY = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  g.translate(VIEW.w / 2 + shX, VIEW.h / 2 + shY);
  g.scale(cam.zoom, cam.zoom);
  g.translate(-cam.x, -cam.y);
  g.drawImage(terrainImage(), 0, 0, WORLD.w, WORLD.h);
  drawWorldRoute(g);
  if (state.waypoint) {
    const w = state.waypoint, bob = Math.sin(state.time * 4) * 7;
    g.strokeStyle = '#7b5ea7'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.x, w.y - 74 + bob); g.stroke();
    g.fillStyle = '#9b7ec4';
    g.beginPath(); g.moveTo(w.x, w.y - 74 + bob); g.lineTo(w.x + 44, w.y - 60 + bob); g.lineTo(w.x, w.y - 44 + bob); g.closePath(); g.fill();
  }
  // Y-sorted entities in view.
  const view = { x0: cam.x - VIEW.w / cam.zoom, x1: cam.x + VIEW.w / cam.zoom, y0: cam.y - VIEW.h / cam.zoom, y1: cam.y + VIEW.h / cam.zoom };
  const ents = [];
  for (const t of TREES) if (t.x > view.x0 && t.x < view.x1 && t.y > view.y0 - 160 && t.y < view.y1) ents.push({ y: t.y, draw: () => drawTree(g, t, state.time) });
  for (const r of ROCKS) if (r.x > view.x0 && r.x < view.x1 && r.y > view.y0 && r.y < view.y1) ents.push({ y: r.y, draw: () => drawRock(g, r) });
  for (const h of HOUSES) if (h.x > view.x0 && h.x < view.x1 && h.y > view.y0 - 160 && h.y < view.y1) ents.push({ y: h.y, draw: () => drawHouse(g, h) });
  for (const l of LANDMARKS) ents.push({ y: l.y + 30, draw: () =>
    drawLandmark(g, l, state.time, state.delivered.has(l.id) || l.id === 'market') });
  for (const s of SHARDS) if (!state.shards.has(s.id)) ents.push({ y: s.y, draw: () => drawShard(g, s, state.time) });
  for (const b of BELLS) ents.push({ y: b.y, draw: () => { drawBell(g, b, state.time, state.bells.has(b.name)); label(g, b.name, b.x, b.y + 34, 19, '#ffe9b0'); } });
  for (const f of FOLK) ents.push({ y: f.y, draw: () => drawFolk(g, f, state.time) });
  const p = state.player;
  if (!p.inCart) ents.push({ y: state.cart.y, draw: () => drawCart(g, state.cart.x, state.cart.y, state.cart.angle, 0, state.time, false) });
  ents.push({ y: p.y + 6, draw: () => {
    if (p.inCart) drawCart(g, p.x, p.y, p.angle, p.speed, state.time, true);
    else drawCourier(g, p.x, p.y, p.facing, p.walk, Math.abs(p.speed) > 25, state.mode !== 'title');
  } });
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) e.draw();
  for (const l of LANDMARKS) label(g, l.name, l.x, l.y + 88, 25);
  // Talk bubble
  if (state.talk && state.mode === 'play') {
    const f = state.talk;
    label(g, `${f.name}: “${f.line}”`, f.x, f.y - 104, 20, '#fff8e6');
  }
  // Particles & floats
  for (const pt of state.particles) {
    const a = 1 - (state.time - pt.born) / pt.life;
    g.globalAlpha = Math.max(0, a); g.fillStyle = pt.color;
    g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (const f of state.floats) {
    const age = state.time - f.born;
    label(g, f.s, f.x, f.y - age * 46, 24, f.color);
  }
  // Drifting cloud shadows + birds
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 977 + state.time * 26) % (WORLD.w + 700)) - 350;
    const cy = 300 + i * 470 + Math.sin(state.time * 0.2 + i) * 40;
    g.fillStyle = 'rgba(40,60,50,0.13)';
    g.beginPath(); g.ellipse(cx, cy, 260, 90, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + 150, cy + 30, 180, 70, 0, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(43,32,24,0.75)'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 613 + state.time * 68) % (WORLD.w + 400)) - 200;
    const by = 240 + i * 330 + Math.sin(state.time * 1.4 + i * 2) * 26;
    const flap = Math.sin(state.time * 9 + i * 1.7) * 9;
    g.beginPath();
    g.moveTo(bx - 17, by - flap); g.quadraticCurveTo(bx - 5, by + 5, bx, by);
    g.quadraticCurveTo(bx + 5, by + 5, bx + 17, by - flap);
    g.stroke();
  }
  g.restore();
  // Dusk grade: the vale warms as the clock runs down.
  if (state.mode !== 'title') {
    const duskiness = Math.max(0, Math.min(0.34, (70 - state.dusk) / 70 * 0.34));
    if (duskiness > 0) { g.fillStyle = `rgba(90,40,80,${duskiness})`; g.fillRect(0, 0, VIEW.w, VIEW.h); }
  }
  const vig = g.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(20,26,18,0.34)');
  g.fillStyle = vig; g.fillRect(0, 0, VIEW.w, VIEW.h);

  if (state.mode === 'title') { drawTitle(g, state); drawMinimap(g, state); return; }
  drawQuestCard(g, state);
  drawTopBar(g, state);
  drawMinimap(g, state);
  drawPrompt(g, state);
  drawBanner(g, state);
  if (state.mapOpen) state.mapRect = drawBigMap(g, state);
  if (state.mode === 'paused') drawPaused(g);
  if (state.mode === 'won' || state.mode === 'lost') drawEnd(g, state);
}

// ---------- Screenshot staging (?shot=1..4): real game states, posed ----------
function applyShot(n) {
  const p = state.player;
  state.shotMode = true;
  if (n === 1) { // Cover: cart on the road, Sunwheel Mill ahead, route + map
    state.mode = 'play'; state.questIdx = 0; state.coins = 30;
    state.shards = new Set([1]); state.dusk = 64;
    p.inCart = true; p.x = 1740; p.y = 2930; p.angle = -0.28; p.speed = 392;
    state.cart = { x: p.x, y: p.y, angle: p.angle };
    state.cam = { x: 2030, y: 2830, zoom: 0.62 };
  }
  if (n === 2) { // Title over Brambleford Market, courier and cart alive
    state.mode = 'title';
    state.cam = { x: 800, y: 2970, zoom: 0.62 };
  }
  if (n === 3) { // Parchment big map mid-route to the observatory
    state.mode = 'play'; state.questIdx = 2; state.delivered = new Set(['mill', 'harbor']);
    state.coins = 160; state.shards = new Set([1, 2, 4, 6, 9]); state.bells = new Set(['South Bell']);
    state.dusk = 52; p.inCart = true; p.x = 5032; p.y = 2686; p.angle = -1.25; p.speed = 360;
    state.cart = { x: p.x, y: p.y, angle: p.angle };
    state.mapOpen = true; state.cam = { x: 5032, y: 2550, zoom: 0.62 };
  }
  if (n === 4) { // Last lantern: Emberwood Shrine, five already lit
    state.mode = 'play'; state.questIdx = 5;
    state.delivered = new Set(['mill', 'harbor', 'observatory', 'falls', 'clock']);
    state.coins = 285; state.shards = new Set([1, 2, 4, 6, 9, 11, 13]); state.bells = new Set(['South Bell', 'East Bell', 'High Bell']);
    state.dusk = 41; p.inCart = false; p.x = 1745; p.y = 1085; p.angle = -2.6; p.facing = -1; p.speed = 0;
    state.cart = { x: 1845, y: 1190, angle: -2.8 };
    state.cam = { x: 1598, y: 1003, zoom: 0.74 };
    banner('🏮 Clocktower of Pell is lit!', 'Last lantern: Emberwood Shrine — six lanterns wake the valley');
    fireworks(1496, 952);
  }
  state.time = 8;
}
const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(shot);

// Fixed-step loop (60 Hz sim, render each frame).
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.12, (now - last) / 1000);
  last = now;
  const step = 1 / 60;
  let guard = 0;
  while (acc >= step && guard++ < 6) { update(step); acc -= step; }
  if (guard >= 6) acc = 0;
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
