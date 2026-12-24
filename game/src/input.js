// One binding table fed by keyboard, mouse and touch. Named actions only:
// move vector, sprint, interact (E), map (M), pause, confirm.
import { unlockAudio } from './audio.js';

export const keys = new Set();
export const pressed = new Set();
export const pointer = { x: 640, y: 360, down: false, clicked: false };
export const stick = { x: 0, y: 0, active: false };
let touchSprint = false, touchInteract = false;

export function moveVector() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (stick.active && Math.hypot(stick.x, stick.y) > 0.18) { x = stick.x; y = stick.y; }
  const m = Math.hypot(x, y);
  return m > 1 ? { x: x / m, y: y / m } : { x, y };
}
export const sprinting = () => keys.has('shift') || touchSprint;
export function takePressed(action) {
  const hit = pressed.has(action) || (action === 'interact' && touchInteract);
  pressed.delete(action);
  if (action === 'interact') touchInteract = false;
  return hit;
}

export function bindInput(canvas) {
  addEventListener('keydown', (e) => {
    unlockAudio();
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!e.repeat) {
      if (k === 'e' || k === ' ') pressed.add('interact');
      if (k === 'm' || k === 'tab') { pressed.add('map'); e.preventDefault(); }
      if (k === 'p' || k === 'escape') pressed.add('pause');
      if (k === 'enter') pressed.add('confirm');
      if (k === 'r') pressed.add('restart');
    }
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => { keys.clear(); stick.active = false; touchSprint = false; });
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - r.left) / r.width * 1280;
    pointer.y = (e.clientY - r.top) / r.height * 720;
  };
  canvas.addEventListener('pointermove', toLocal);
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio(); toLocal(e);
    if (e.pointerType === 'touch') document.body.classList.add('touch');
    pointer.down = true; pointer.clicked = true;
  });
  addEventListener('pointerup', () => { pointer.down = false; });

  const stickEl = document.getElementById('stick');
  const knob = document.getElementById('stick-knob');
  const setStick = (e) => {
    const r = stickEl.getBoundingClientRect();
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    stick.x = dx; stick.y = dy; stick.active = true;
    knob.style.transform = `translate(${dx * 32}px, ${dy * 32}px)`;
  };
  stickEl.addEventListener('pointerdown', (e) => { unlockAudio(); stickEl.setPointerCapture(e.pointerId); setStick(e); });
  stickEl.addEventListener('pointermove', (e) => { if (stick.active) setStick(e); });
  const endStick = () => { stick.active = false; stick.x = 0; stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', endStick);
  stickEl.addEventListener('pointercancel', endStick);
  const hold = (id, on, off) => {
    const el = document.getElementById(id);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); unlockAudio(); on(); });
    el.addEventListener('pointerup', off);
    el.addEventListener('pointerleave', off);
  };
  hold('btn-act', () => { touchInteract = true; }, () => {});
  hold('btn-run', () => { touchSprint = true; }, () => { touchSprint = false; });
  hold('btn-map', () => pressed.add('map'), () => {});
}
