// Code-drawn sprites with one art direction: warm storybook shapes, dark
// outlines, saturated hero against a calmer vale. Every landmark is a
// silhouette you can recognise from across the map.
const OUT = 'rgba(43,32,24,0.85)';
export function shadow(g, x, y, rx, ry) {
  g.fillStyle = 'rgba(30,45,30,0.28)';
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
}
export function label(g, text, x, y, size = 21, color = '#fff8e6') {
  g.font = `bold ${size}px Georgia, serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 22;
  g.fillStyle = 'rgba(38,30,22,0.72)';
  g.beginPath(); g.roundRect(x - w / 2, y - size * 0.78, w, size * 1.56, size * 0.7); g.fill();
  g.fillStyle = color; g.fillText(text, x, y + 1);
}
export function drawTree(g, t, time) {
  const sway = Math.sin(time * 0.9 + t.x * 0.01) * 2.2;
  shadow(g, t.x, t.y + 4, 30 * t.s, 10 * t.s);
  g.fillStyle = '#6e4a2c';
  g.fillRect(t.x - 5 * t.s, t.y - 26 * t.s, 10 * t.s, 30 * t.s);
  if (t.pine) {
    const greens = ['#2e6b46', '#357a4e', '#2a5f3e'];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * t.s, top = t.y - (52 + i * 34) * t.s;
      g.fillStyle = greens[(i + Math.floor(t.tone * 3)) % 3];
      g.beginPath();
      g.moveTo(t.x - w / 2 + sway * i * 0.4, top + 44 * t.s);
      g.lineTo(t.x + sway * (i + 1) * 0.4, top);
      g.lineTo(t.x + w / 2 + sway * i * 0.4, top + 44 * t.s);
      g.closePath(); g.fill();
    }
  } else {
    const cols = ['#4d8f3f', '#5da34a', '#6fb457'];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + t.tone * 3;
      g.fillStyle = cols[i % 3];
      g.beginPath();
      g.arc(t.x + Math.cos(a) * 20 * t.s + sway, t.y - 52 * t.s + Math.sin(a) * 13 * t.s, (27 - i * 2.5) * t.s, 0, 7);
      g.fill();
    }
    g.fillStyle = 'rgba(255,214,120,0.8)';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(t.x + (i - 1) * 18 * t.s + sway, t.y - 46 * t.s + (i % 2) * 14 * t.s, 3.4 * t.s, 0, 7); g.fill(); }
  }
}
export function drawRock(g, r) {
  shadow(g, r.x, r.y + 3, 22 * r.s, 8 * r.s);
  g.fillStyle = '#8b95a1';
  g.beginPath();
  g.moveTo(r.x - 22 * r.s, r.y + 4); g.lineTo(r.x - 10 * r.s, r.y - 20 * r.s);
  g.lineTo(r.x + 12 * r.s, r.y - 24 * r.s); g.lineTo(r.x + 24 * r.s, r.y + 4); g.closePath(); g.fill();
  g.fillStyle = '#a7b2bd';
  g.beginPath(); g.moveTo(r.x - 10 * r.s, r.y - 20 * r.s); g.lineTo(r.x + 12 * r.s, r.y - 24 * r.s); g.lineTo(r.x + 4 * r.s, r.y - 6 * r.s); g.closePath(); g.fill();
}
const ROOFS = ['#b8502f', '#c96f3b', '#9c4a5e', '#7a6a9e', '#4f7d8c'];
export function drawHouse(g, h) {
  const w = 74 * h.s, bh = 52 * h.s;
  shadow(g, h.x, h.y + 6, w * 0.62, 13 * h.s);
  g.fillStyle = '#f3e3c2'; g.strokeStyle = OUT; g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(h.x - w / 2, h.y - bh, w, bh, 5); g.fill(); g.stroke();
  g.fillStyle = ROOFS[Math.floor(h.hue * ROOFS.length)];
  g.beginPath();
  g.moveTo(h.x - w / 2 - 10 * h.s, h.y - bh + 4); g.lineTo(h.x, h.y - bh - 42 * h.s); g.lineTo(h.x + w / 2 + 10 * h.s, h.y - bh + 4);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6e4a2c'; g.fillRect(h.x - 9 * h.s, h.y - 30 * h.s, 18 * h.s, 30 * h.s);
  g.fillStyle = '#ffd977';
  g.fillRect(h.x - w / 2 + 10 * h.s, h.y - bh + 14 * h.s, 14 * h.s, 14 * h.s);
  g.fillRect(h.x + w / 2 - 24 * h.s, h.y - bh + 14 * h.s, 14 * h.s, 14 * h.s);
}
function lanternPost(g, x, y, lit, time) {
  g.strokeStyle = '#4a3524'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 58); g.stroke();
  const glow = lit ? 0.75 + Math.sin(time * 5 + x) * 0.2 : 0.25;
  const grad = g.createRadialGradient(x, y - 66, 2, x, y - 66, lit ? 52 : 22);
  grad.addColorStop(0, `rgba(255,205,90,${glow})`); grad.addColorStop(1, 'rgba(255,205,90,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(x, y - 66, lit ? 52 : 22, 0, 7); g.fill();
  g.fillStyle = lit ? '#ffcf5c' : '#cbb98f'; g.strokeStyle = OUT; g.lineWidth = 2;
  g.beginPath(); g.roundRect(x - 10, y - 80, 20, 27, 6); g.fill(); g.stroke();
  g.fillStyle = '#7a3b2e'; g.beginPath(); g.moveTo(x - 14, y - 80); g.lineTo(x, y - 94); g.lineTo(x + 14, y - 80); g.closePath(); g.fill();
}
export function drawLandmark(g, l, time, lit) {
  const { x, y } = l;
  shadow(g, x, y + 12, 92, 24);
  g.strokeStyle = OUT; g.lineWidth = 3;
  if (l.kind === 'market') {
    for (const [dx, c] of [[-86, '#e4572e'], [0, '#f2a541'], [86, '#2e86ab']]) {
      g.fillStyle = '#f3e3c2'; g.fillRect(x + dx - 42, y - 56, 84, 56); g.strokeRect(x + dx - 42, y - 56, 84, 56);
      g.fillStyle = c;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + dx - 33 + i * 22, y - 56, 12, Math.PI, 0); g.fill(); }
      g.fillStyle = '#8a5a34'; g.fillRect(x + dx - 42, y - 26, 84, 10);
      g.fillStyle = '#ffd166';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + dx - 28 + i * 19, y - 34, 7, 0, 7); g.fill(); }
    }
    g.strokeStyle = '#4a3524'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 120, y - 118); g.quadraticCurveTo(x, y - 88, x + 120, y - 118); g.stroke();
    for (let i = 0; i < 9; i++) {
      const t = i / 8, bx = x - 120 + t * 240, by = y - 118 + Math.sin(t * Math.PI) * 26;
      g.fillStyle = ['#e4572e', '#ffd166', '#2e86ab', '#7a9e43'][i % 4];
      g.beginPath(); g.moveTo(bx - 9, by); g.lineTo(bx + 9, by); g.lineTo(bx, by + 20); g.closePath(); g.fill();
    }
  } else if (l.kind === 'mill') {
    g.fillStyle = '#e8dcc0';
    g.beginPath(); g.moveTo(x - 46, y); g.lineTo(x - 30, y - 150); g.lineTo(x + 30, y - 150); g.lineTo(x + 46, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b8502f';
    g.beginPath(); g.moveTo(x - 42, y - 148); g.lineTo(x, y - 196); g.lineTo(x + 42, y - 148); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#6e4a2c'; g.fillRect(x - 13, y - 46, 26, 46);
    g.fillStyle = '#ffd977'; g.fillRect(x - 11, y - 112, 22, 24);
    const a = time * 0.55;
    g.save(); g.translate(x, y - 158); g.rotate(a);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.strokeStyle = '#6e4a2c'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -104); g.stroke();
      g.fillStyle = 'rgba(255,248,230,0.92)'; g.strokeStyle = OUT; g.lineWidth = 2;
      g.beginPath(); g.roundRect(4, -104, 34, 76, 5); g.fill(); g.stroke();
    }
    g.restore();
    g.fillStyle = '#f2a541'; g.beginPath(); g.arc(x, y - 158, 13, 0, 7); g.fill(); g.stroke();
  } else if (l.kind === 'harbor') {
    g.fillStyle = '#8a5a34'; g.fillRect(x - 130, y + 6, 260, 20);
    for (let i = 0; i < 7; i++) g.fillRect(x - 122 + i * 40, y + 22, 10, 30);
    for (const [dx, c, s] of [[-78, '#c94f6d', 1], [44, '#2e86ab', 1.25]]) {
      g.fillStyle = '#7a4a2c';
      g.beginPath(); g.moveTo(x + dx - 52 * s, y + 34); g.lineTo(x + dx + 52 * s, y + 34); g.lineTo(x + dx + 34 * s, y + 58); g.lineTo(x + dx - 34 * s, y + 58); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#4a3524'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(x + dx, y + 34); g.lineTo(x + dx, y - 92 * s); g.stroke();
      g.fillStyle = '#fff8e6';
      g.beginPath(); g.moveTo(x + dx + 4, y - 90 * s); g.lineTo(x + dx + 46 * s, y + 26); g.lineTo(x + dx + 4, y + 26); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = c;
      g.beginPath(); g.moveTo(x + dx, y - 92 * s); g.lineTo(x + dx + 34 * s, y - 82 * s); g.lineTo(x + dx, y - 70 * s); g.closePath(); g.fill();
    }
    g.fillStyle = '#f3e3c2'; g.fillRect(x + 118, y - 104, 34, 104); g.strokeRect(x + 118, y - 104, 34, 104);
    g.fillStyle = '#c94f6d'; g.fillRect(x + 118, y - 104, 34, 20); g.fillRect(x + 118, y - 62, 34, 20);
    lanternPost(g, x + 135, y - 104, true, time);
  } else if (l.kind === 'observatory') {
    g.fillStyle = '#8d99ae';
    g.beginPath(); g.ellipse(x, y + 8, 118, 34, 0, 0, 7); g.fill();
    g.fillStyle = '#e6ddcb';
    g.beginPath(); g.roundRect(x - 58, y - 118, 116, 118, 10); g.fill(); g.stroke();
    g.fillStyle = '#5b6b8c';
    g.beginPath(); g.arc(x, y - 118, 62, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.save(); g.translate(x + 18, y - 158); g.rotate(-0.62);
    g.fillStyle = '#c9a86a'; g.beginPath(); g.roundRect(0, -13, 118, 26, 8); g.fill(); g.stroke();
    g.fillStyle = '#7fb3d5'; g.beginPath(); g.arc(118, 0, 14, 0, 7); g.fill(); g.stroke();
    g.restore();
    g.fillStyle = '#ffd977'; g.fillRect(x - 34, y - 84, 22, 28); g.fillRect(x + 14, y - 84, 22, 28);
    g.fillStyle = '#4a3b5c'; g.fillRect(x - 13, y - 52, 26, 52);
    for (let i = 0; i < 5; i++) {
      const sx = x - 110 + i * 54, sy = y - 210 - Math.sin(time * 2 + i * 2) * 5;
      g.fillStyle = 'rgba(255,240,180,0.95)';
      g.beginPath(); g.arc(sx, sy, 4, 0, 7); g.fill();
    }
  } else if (l.kind === 'falls') {
    g.fillStyle = '#7d8b99';
    g.beginPath(); g.moveTo(x - 150, y + 40); g.lineTo(x - 96, y - 190); g.lineTo(x - 30, y - 150); g.lineTo(x - 26, y + 40); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + 150, y + 40); g.lineTo(x + 96, y - 190); g.lineTo(x + 30, y - 150); g.lineTo(x + 26, y + 40); g.closePath(); g.fill(); g.stroke();
    const grad = g.createLinearGradient(0, y - 170, 0, y + 50);
    grad.addColorStop(0, '#bfe9f2'); grad.addColorStop(1, '#4fa8c4');
    g.fillStyle = grad; g.fillRect(x - 30, y - 168, 60, 212);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const fx = x - 20 + i * 13, off = (time * 130 + i * 47) % 200;
      g.beginPath(); g.moveTo(fx, y - 168 + off); g.lineTo(fx, y - 128 + off); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 6; i++) {
      const a = time * 2.4 + i * 1.05;
      g.beginPath(); g.ellipse(x + Math.cos(a) * 46, y + 46 + Math.sin(a) * 8, 24, 10, 0, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(255,120,140,0.55)'; g.lineWidth = 9;
    g.beginPath(); g.arc(x, y + 40, 108, Math.PI * 1.12, Math.PI * 1.62); g.stroke();
    g.strokeStyle = 'rgba(255,205,90,0.55)';
    g.beginPath(); g.arc(x, y + 40, 92, Math.PI * 1.12, Math.PI * 1.62); g.stroke();
  } else if (l.kind === 'clock') {
    g.fillStyle = '#e8dcc0';
    g.beginPath(); g.roundRect(x - 44, y - 238, 88, 238, 8); g.fill(); g.stroke();
    g.fillStyle = '#c94f6d';
    g.beginPath(); g.moveTo(x - 58, y - 236); g.lineTo(x, y - 318); g.lineTo(x + 58, y - 236); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x, y - 326, 10, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(x, y - 186, 36, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#3a2c22'; g.lineWidth = 5; g.lineCap = 'round';
    const ha = -Math.PI / 2 + (time % 60) / 60 * Math.PI * 2;
    g.beginPath(); g.moveTo(x, y - 186); g.lineTo(x + Math.cos(ha) * 27, y - 186 + Math.sin(ha) * 27); g.stroke();
    g.beginPath(); g.moveTo(x, y - 186); g.lineTo(x + 16, y - 200); g.stroke();
    g.fillStyle = '#ffd977'; g.fillRect(x - 14, y - 118, 28, 38);
    g.fillStyle = '#5b3a4a'; g.beginPath(); g.roundRect(x - 17, y - 58, 34, 58, 14); g.fill();
    g.fillStyle = 'rgba(201,79,109,0.9)';
    g.beginPath(); g.moveTo(x, y - 318); g.lineTo(x + 44 + Math.sin(time * 3) * 5, y - 306); g.lineTo(x, y - 292); g.closePath(); g.fill();
  } else if (l.kind === 'shrine') {
    for (const dx of [-88, 88]) {
      g.fillStyle = '#a63d40'; g.fillRect(x + dx - 11, y - 150, 22, 150); g.strokeRect(x + dx - 11, y - 150, 22, 150);
    }
    g.fillStyle = '#c14953';
    g.beginPath(); g.moveTo(x - 132, y - 150); g.quadraticCurveTo(x, y - 188, x + 132, y - 150);
    g.lineTo(x + 132, y - 126); g.quadraticCurveTo(x, y - 160, x - 132, y - 126); g.closePath(); g.fill(); g.stroke();
    g.fillRect(x - 104, y - 112, 208, 16); g.strokeRect(x - 104, y - 112, 208, 16);
    g.fillStyle = '#f3e3c2'; g.beginPath(); g.roundRect(x - 40, y - 76, 80, 76, 8); g.fill(); g.stroke();
    g.fillStyle = '#d1495b';
    g.beginPath(); g.moveTo(x - 54, y - 74); g.lineTo(x, y - 116); g.lineTo(x + 54, y - 74); g.closePath(); g.fill(); g.stroke();
    lanternPost(g, x, y + 6, lit, time);
    for (let i = 0; i < 6; i++) lanternPost(g, x - 125 + i * 50, y + 44, lit, time + i);
  }
  if (l.kind !== 'shrine' && l.kind !== 'harbor') lanternPost(g, x + 104, y + 30, lit, time);
}
export function drawCourier(g, x, y, facing, walkPhase, moving, carrying) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase * 0.4) * 1.6;
  const swing = moving ? Math.sin(walkPhase) * 11 : 0;
  shadow(g, x, y + 4, 24, 9);
  g.strokeStyle = '#3d4a6b'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y - 26 - bob); g.lineTo(x - 8 + swing, y - 2); g.stroke();
  g.beginPath(); g.moveTo(x, y - 26 - bob); g.lineTo(x + 8 - swing, y - 2); g.stroke();
  g.fillStyle = '#e4572e'; g.strokeStyle = OUT; g.lineWidth = 2.5; // scarlet courier coat
  g.beginPath(); g.roundRect(x - 17, y - 62 - bob, 34, 42, 11); g.fill(); g.stroke();
  g.fillStyle = '#ffd166'; g.fillRect(x - 17, y - 34 - bob, 34, 7);
  g.strokeStyle = '#c94f2e'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(x - 15, y - 54 - bob); g.lineTo(x - 26, y - 34 - bob - swing * 0.6); g.stroke();
  g.beginPath(); g.moveTo(x + 15, y - 54 - bob); g.lineTo(x + 27, y - 36 - bob + swing * 0.6); g.stroke();
  g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(x, y - 76 - bob, 15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2e6b46'; // green cap with a feather
  g.beginPath(); g.arc(x, y - 80 - bob, 16, Math.PI, 0); g.closePath(); g.fill();
  g.fillRect(x + (facing >= 0 ? 4 : -26), y - 82 - bob, 22, 6);
  g.strokeStyle = '#ffd166'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x - 8, y - 92 - bob); g.quadraticCurveTo(x - 20, y - 108 - bob, x - 12, y - 118 - bob); g.stroke();
  g.fillStyle = '#2b2018';
  g.beginPath(); g.arc(x + facing * 6 - 4, y - 76 - bob, 2.2, 0, 7); g.arc(x + facing * 6 + 5, y - 76 - bob, 2.2, 0, 7); g.fill();
  if (carrying) lanternPost(g, x + 34, y + 2, true, walkPhase);
}
export function drawCart(g, x, y, angle, speed, time, rider) {
  g.save(); g.translate(x, y); g.rotate(angle);
  shadow(g, 0, 16, 86, 20);
  // Moss the horse
  const gallop = Math.min(1, Math.abs(speed) / 300);
  const legSwing = Math.sin(time * (4 + gallop * 9)) * (4 + gallop * 13);
  g.strokeStyle = '#5d4030'; g.lineWidth = 9; g.lineCap = 'round';
  for (const [lx, ph] of [[52, 0], [64, 1], [96, 1], [108, 0]]) {
    g.beginPath(); g.moveTo(lx, 6); g.lineTo(lx + (ph ? legSwing : -legSwing), 30); g.stroke();
  }
  g.fillStyle = '#8a5f43'; g.strokeStyle = OUT; g.lineWidth = 2.5;
  g.beginPath(); g.ellipse(80, -8, 52, 27, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); // arched neck into a long horse head
  g.moveTo(108, -26); g.quadraticCurveTo(128, -52, 146, -50);
  g.lineTo(168, -30); g.quadraticCurveTo(172, -18, 158, -16);
  g.lineTo(132, -18); g.quadraticCurveTo(120, -6, 112, 4);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a5f43'; // ears
  g.beginPath(); g.moveTo(138, -50); g.lineTo(142, -66); g.lineTo(150, -52); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#4a3226'; // mane
  g.beginPath(); g.ellipse(112, -40, 30, 11, -0.75, 0, 7); g.fill();
  g.beginPath(); g.moveTo(38, -14); g.quadraticCurveTo(18, 6, 30, 30); g.lineTo(46, 12); g.closePath(); g.fill();
  g.fillStyle = '#2b2018'; g.beginPath(); g.arc(150, -38, 3.4, 0, 7); g.fill();
  g.beginPath(); g.arc(164, -24, 2.6, 0, 7); g.fill(); // nostril
  g.fillStyle = '#c94f6d'; g.fillRect(58, -36, 40, 13); // saddle blanket
  g.strokeStyle = '#6e4a2c'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(44, 2); g.lineTo(-6, 8); g.stroke();
  g.beginPath(); g.moveTo(44, 14); g.lineTo(-6, 18); g.stroke();
  // Lantern cart
  g.fillStyle = '#a63d40';
  g.beginPath(); g.roundRect(-72, -30, 82, 52, 9); g.fill(); g.stroke();
  g.fillStyle = '#f2a541'; g.fillRect(-72, -30, 82, 12);
  g.fillStyle = '#fff3d6';
  g.beginPath(); g.arc(-52, -44, 17, Math.PI, 0); g.arc(-18, -44, 17, Math.PI, 0); g.fill(); g.stroke();
  for (const wx of [-54, -2]) {
    g.fillStyle = '#4a3524'; g.beginPath(); g.arc(wx, 26, 17, 0, 7); g.fill();
    g.strokeStyle = '#c9a86a'; g.lineWidth = 4;
    const wa = time * speed * 0.02;
    g.beginPath(); g.moveTo(wx - Math.cos(wa) * 13, 26 - Math.sin(wa) * 13); g.lineTo(wx + Math.cos(wa) * 13, 26 + Math.sin(wa) * 13); g.stroke();
    g.beginPath(); g.moveTo(wx - Math.cos(wa + 1.57) * 13, 26 - Math.sin(wa + 1.57) * 13); g.lineTo(wx + Math.cos(wa + 1.57) * 13, 26 + Math.sin(wa + 1.57) * 13); g.stroke();
  }
  g.restore();
  lanternPost(g, x + Math.cos(angle) * -78, y + Math.sin(angle) * -78 + 6, true, time);
  if (rider) drawCourier(g, x + Math.cos(angle) * -34, y + Math.sin(angle) * -34 - 16, Math.cos(angle) >= 0 ? 1 : -1, time * 2, false, true);
}
export function drawFolk(g, f, time) {
  const bob = Math.sin(time * 2 + f.x) * 2;
  shadow(g, f.x, f.y + 3, 18, 7);
  g.fillStyle = f.c; g.strokeStyle = OUT; g.lineWidth = 2;
  g.beginPath(); g.roundRect(f.x - 13, f.y - 46 + bob, 26, 46, 9); g.fill(); g.stroke();
  g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(f.x, f.y - 58 + bob, 12, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#4a3524'; g.beginPath(); g.arc(f.x, f.y - 62 + bob, 12, Math.PI, 0); g.closePath(); g.fill();
}
export function drawShard(g, s, time) {
  const bob = Math.sin(time * 2.6 + s.id * 1.7) * 6;
  const grad = g.createRadialGradient(s.x, s.y - 26 + bob, 2, s.x, s.y - 26 + bob, 44);
  grad.addColorStop(0, 'rgba(140,240,255,0.75)'); grad.addColorStop(1, 'rgba(140,240,255,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(s.x, s.y - 26 + bob, 44, 0, 7); g.fill();
  g.fillStyle = '#8ef0ff'; g.strokeStyle = '#2c6e8c'; g.lineWidth = 2;
  g.beginPath();
  g.moveTo(s.x, s.y - 52 + bob); g.lineTo(s.x + 13, s.y - 26 + bob); g.lineTo(s.x, s.y - 4 + bob); g.lineTo(s.x - 13, s.y - 26 + bob);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(s.x, s.y - 52 + bob); g.lineTo(s.x + 13, s.y - 26 + bob); g.lineTo(s.x, s.y - 26 + bob); g.closePath(); g.fill();
}
export function drawBell(g, b, time, rung) {
  shadow(g, b.x, b.y + 4, 40, 12);
  g.strokeStyle = '#6e4a2c'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(b.x - 34, b.y); g.lineTo(b.x - 26, b.y - 96); g.stroke();
  g.beginPath(); g.moveTo(b.x + 34, b.y); g.lineTo(b.x + 26, b.y - 96); g.stroke();
  g.beginPath(); g.moveTo(b.x - 44, b.y - 96); g.lineTo(b.x + 44, b.y - 96); g.stroke();
  const swing = rung ? Math.sin(time * 6) * 0.24 : Math.sin(time * 1.2 + b.x) * 0.05;
  g.save(); g.translate(b.x, b.y - 96); g.rotate(swing);
  g.fillStyle = rung ? '#ffd166' : '#c9a86a'; g.strokeStyle = OUT; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-8, 6); g.quadraticCurveTo(-26, 34, -30, 56); g.lineTo(30, 56); g.quadraticCurveTo(26, 34, 8, 6); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, 62, 8, 0, 7); g.fill();
  g.restore();
}
