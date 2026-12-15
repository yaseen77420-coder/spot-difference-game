// Second Look: Twin Postcards — game state, input, HUD and screens.
// The scenes themselves are painted by scenes.js; this file owns everything
// the player touches: marking differences, hints, the magnifier, the timer,
// scoring, progress saving, and the title / pause / win overlays.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { PAINTERS } from './scenes.js';
import { rr, circ, ell, line, txt, grad, glow, star } from './paint-kit.js';
import { sound } from './audio.js';

const W = 1280;
const H = 800;
const PANEL_Y = 112;
const PANEL_X = [28, 652];
const SAVE_KEY = 'second-look-progress-v1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.has('shot');

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p.stars) && p.stars.length === LEVELS.length) return p;
    }
  } catch { /* private mode etc. — play without saving */ }
  return { unlocked: 0, stars: [0, 0, 0, 0], best: [0, 0, 0, 0] };
}

const state = {
  screen: 'title', // title | play | pause | win | timeout | complete
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  timeLeft: 0,
  score: 0,
  levelScore: 0,
  mistakes: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  hintTarget: null,
  hintT: 0,
  wrongMarks: [],
  particles: [],
  floaters: [],
  shakeT: 0,
  mouse: { x: -100, y: -100, down: false, rightDown: false },
  lensOn: false,
  reticle: { x: 300, y: 310, show: false },
  winAt: 0,
  lastTickSecond: -1,
  lastFindAt: -10,
  toast: '',
  toastT: 0,
  toastDur: 2.2,
  progress: loadProgress(),
  freeze: false,
  now: 0,
};
window.SECOND_LOOK = state;

function saveProgress() {
  if (shotMode) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.progress)); } catch { /* ignore */ }
}

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().differences.length - state.found.size; }

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.timeLeft = level().time;
  state.mistakes = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.hintTarget = null;
  state.hintT = 0;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  state.levelScore = 0;
  if (!keepScore) state.score = 0;
  state.lastTickSecond = -1;
  state.screen = 'play';
}

function addScore(n) {
  state.score = Math.max(0, state.score + n);
  state.levelScore = Math.max(0, state.levelScore + n);
}

function burst(px, py, colour) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 46 + Math.random() * 90;
    state.particles.push({
      x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34,
      life: 0.75, t: 0, colour, r: 2.4 + Math.random() * 2.6,
    });
  }
}

function markAt(px, py, side = 1) {
  if (state.screen !== 'play' || state.winAt) return;
  const diffs = level().differences;
  const hit = diffs.find((d) => !state.found.has(d.id) &&
    Math.hypot(px - d.x, py - d.y) <= d.r + 8);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, state.now);
    state.lastFindAt = state.now;
    const gain = 100 + state.streak * 20;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    addScore(gain);
    sound.find(state.streak - 1);
    for (const s of [0, 1]) burst(PANEL_X[s] + hit.x, PANEL_Y + hit.y, level().accent);
    // The points float up from the panel the player actually clicked,
    // with a smaller echo on its twin so both markers feel rewarded.
    state.floaters.push({ x: PANEL_X[side] + hit.x, y: PANEL_Y + hit.y - 36, text: `+${gain}`, t: 0, big: true });
    state.floaters.push({ x: PANEL_X[1 - side] + hit.x, y: PANEL_Y + hit.y - 30, text: `+${gain}`, t: 0 });
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintT = 0;
    // Name what changed — the recap label doubles as the found-toast.
    if (remaining() === 1) {
      toast(`✓ ${hit.label} — one left!`, 2.6);
      sound.oneLeft();
    } else if (remaining() > 1) {
      toast(`✓ ${hit.label}`, 2.0);
    }
    if (remaining() === 0) state.winAt = state.now + 0.85;
    return;
  }
  // Clicking an already-found ring is forgiven; anything else is a mistake.
  const onFound = diffs.some((d) => state.found.has(d.id) &&
    Math.hypot(px - d.x, py - d.y) <= d.r + 8);
  if (onFound) return;
  state.mistakes += 1;
  state.streak = 0;
  addScore(-50);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.shakeT = 0.38;
  state.wrongMarks.push({ x: px, y: py, t: 0 });
  sound.wrong();
  state.floaters.push({ x: PANEL_X[side] + px, y: PANEL_Y + py - 28, text: '-5s', t: 0, bad: true, big: true });
  if (state.timeLeft <= 0) timeout();
}

function useHint() {
  if (state.screen !== 'play' || state.winAt) return;
  if (state.hintsLeft <= 0) { toast('No hints left in this scene'); return; }
  const open = level().differences.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  state.hintTarget = open[Math.floor(Math.random() * open.length)];
  state.hintT = 2.8;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  addScore(-75);
  sound.hint();
}

function toast(msg, dur = 2.2) { state.toast = msg; state.toastT = dur; state.toastDur = dur; }

function starsFor() {
  if (state.mistakes <= 1 && state.hintsUsed === 0) return 3;
  if (state.mistakes <= 4 && state.hintsUsed <= 1) return 2;
  return 1;
}

function winLevel() {
  state.winAt = 0;
  const bonus = Math.round(state.timeLeft) * 2;
  addScore(bonus);
  state.winBonus = bonus;
  state.winStars = starsFor();
  const i = state.levelIndex;
  state.progress.stars[i] = Math.max(state.progress.stars[i], state.winStars);
  state.progress.best[i] = Math.max(state.progress.best[i], state.levelScore);
  state.progress.unlocked = Math.max(state.progress.unlocked, Math.min(i + 1, LEVELS.length - 1));
  saveProgress();
  state.screen = 'win';
  sound.win(state.winStars);
}

function timeout() {
  state.screen = 'timeout';
  sound.lose();
}

/* ------------------------------------------------------------------ input */

let buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, label, ...opts });
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
    state.mouse.y >= y && state.mouse.y <= y + h;
  if (hover) { // lift: a soft shadow under the hovered pill
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
  }
  rr(ctx, x, y - (hover ? 1.5 : 0), w, h, h / 2);
  ctx.fillStyle = opts.primary ? (hover ? '#ffc46b' : '#ffb454')
    : hover ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.primary ? '#e08a2e' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  txt(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.primary ? '#4a2c08' : '#f4eefc', 'center', 700);
  return hover;
}

function panelAt(mx, my) {
  for (const side of [0, 1]) {
    const x = mx - PANEL_X[side];
    const y = my - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { side, x, y };
  }
  return null;
}

function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  const overButton = buttons.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  canvas.style.cursor = overButton ? 'pointer' : state.screen === 'play' ? 'crosshair' : 'default';
});
canvas.addEventListener('pointerdown', (ev) => {
  sound.unlock();
  const p = toLogical(ev);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  if (ev.button === 2) { state.mouse.rightDown = true; return; }
  const b = buttons.find((btn) => p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h);
  if (b) { handleButton(b.id); return; }
  if (state.screen === 'play') {
    const hit = panelAt(p.x, p.y);
    if (hit) markAt(hit.x, hit.y, hit.side);
  }
});
window.addEventListener('pointerup', (ev) => {
  if (ev.button === 2) state.mouse.rightDown = false;
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

function handleButton(id) {
  sound.click();
  if (id === 'play') {
    const next = LEVELS.findIndex((_, i) => state.progress.stars[i] === 0 && i <= state.progress.unlocked);
    startLevel(next === -1 ? 0 : next, false);
  } else if (id.startsWith('scene-')) {
    const i = Number(id.slice(6));
    if (i <= state.progress.unlocked) startLevel(i, false);
    else toast('Finish the scene before this one to unlock it');
  } else if (id === 'hint') useHint();
  else if (id === 'lens') { state.lensOn = !state.lensOn; toast(state.lensOn ? 'Magnifier on — move the mouse over a postcard' : 'Magnifier off'); }
  else if (id === 'pause') { if (state.screen === 'play') state.screen = 'pause'; }
  else if (id === 'resume') state.screen = 'play';
  else if (id === 'restart') { state.score = Math.max(0, state.score - state.levelScore); startLevel(state.levelIndex); }
  else if (id === 'menu') state.screen = 'title';
  else if (id === 'sound') toast(sound.toggle() ? 'Sound off' : 'Sound on');
  else if (id === 'next') {
    if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
    else state.screen = 'complete';
  } else if (id === 'replay') { state.score = Math.max(0, state.score - state.levelScore); startLevel(state.levelIndex); }
  else if (id === 'again') startLevel(0, false);
}

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  sound.unlock();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  const step = ev.shiftKey ? 4 : 16;
  if (k.startsWith('arrow') || ['w', 'a', 's', 'd'].includes(k)) {
    state.reticle.show = true;
    if (k === 'arrowleft' || k === 'a') state.reticle.x -= step;
    if (k === 'arrowright' || k === 'd') state.reticle.x += step;
    if (k === 'arrowup' || k === 'w') state.reticle.y -= step;
    if (k === 'arrowdown' || k === 's') state.reticle.y += step;
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y));
    return;
  }
  if (k === 'enter' || k === ' ') {
    if (state.screen === 'play' && state.reticle.show) markAt(state.reticle.x, state.reticle.y, 0);
    else if (state.screen === 'title') handleButton('play');
    else if (state.screen === 'win') handleButton('next');
    return;
  }
  if (k === 'h') useHint();
  else if (k === 'm') handleButton('lens');
  else if (k === 'p' || k === 'escape') {
    if (state.screen === 'play') state.screen = 'pause';
    else if (state.screen === 'pause') state.screen = 'play';
  } else if (k === 'r' && (state.screen === 'play' || state.screen === 'pause' || state.screen === 'timeout')) handleButton('restart');
  else if (k >= '1' && k <= '4') {
    const i = Number(k) - 1;
    if (i <= state.progress.unlocked && state.screen !== 'play') startLevel(i, state.screen !== 'title');
    else if (i > state.progress.unlocked) toast('That scene is still locked');
  }
});

/* ---------------------------------------------------------------- drawing */

function backdrop() {
  grad(ctx, 0, 0, W, H, [[0, '#241a42'], [0.55, '#1a1230'], [1, '#120c22']]);
  glow(ctx, 240, 90, 340, 'rgba(125,79,201,0.20)');
  glow(ctx, 1060, 720, 380, 'rgba(31,138,140,0.16)');
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173) % 1280) + ((i * 37) % 23);
    const y = ((i * 97) % 800) + ((i * 13) % 17);
    circ(ctx, x, y, 1.1, 'rgba(255,246,220,0.20)');
  }
}

function drawMarker(x, y, r, pop) {
  // Back-out easing: the ring overshoots a touch, then settles — the
  // little spring that makes a find feel snapped into place. A fading
  // ripple ring expands out of it over the same half-second.
  const back = 1.9;
  const scale = pop < 1
    ? 0.35 + 0.65 * (1 + (back + 1) * Math.pow(pop - 1, 3) + back * Math.pow(pop - 1, 2))
    : 1;
  if (pop < 1) {
    ctx.beginPath();
    ctx.arc(x, y, r * (0.7 + pop * 1.15), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(55,224,139,${0.55 * (1 - pop)})`;
    ctx.lineWidth = 3.4 * (1 - pop) + 0.6;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(55,224,139,0.10)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,40,30,0.55)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#37e08b';
  ctx.lineWidth = 4.4;
  ctx.stroke();
  circ(ctx, r * 0.72, -r * 0.72, 11, '#37e08b');
  ctx.strokeStyle = '#0d3b26';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(r * 0.72 - 5, -r * 0.72);
  ctx.lineTo(r * 0.72 - 1.4, -r * 0.72 + 4.4);
  ctx.lineTo(r * 0.72 + 5.6, -r * 0.72 - 4.6);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(side) {
  const x0 = PANEL_X[side];
  const shake = state.shakeT > 0 ? Math.sin(state.now * 70) * 5 * state.shakeT : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // postcard frame
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  rr(ctx, x0 - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 14);
  ctx.fillStyle = '#f7f1e2';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  rr(ctx, x0, PANEL_Y, PANEL_W, PANEL_H, 8);
  ctx.clip();
  ctx.translate(x0, PANEL_Y);
  const diffs = side === 1
    ? new Set(level().differences.map((d) => d.id))
    : new Set();
  PAINTERS[level().id](ctx, diffs);
  ctx.restore();
  // found markers + hint pulse + wrong marks + reticle, in panel space
  ctx.save();
  ctx.translate(x0, PANEL_Y);
  if (state.hintT > 0 && state.hintTarget) {
    const d = state.hintTarget;
    const pulse = 0.5 + 0.5 * Math.sin(state.now * 6);
    ctx.beginPath();
    ctx.arc(d.x, d.y, 78 + pulse * 16, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,196,64,${0.55 + pulse * 0.4})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Badge stays inside the panel even when the hint hugs an edge.
    const bx = Math.max(20, Math.min(PANEL_W - 20, d.x));
    const by = Math.max(22, d.y - 92 - pulse * 8);
    circ(ctx, bx, by, 13, '#ffc440');
    ctx.strokeStyle = 'rgba(74,44,8,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, '?', bx, by + 1, 19, '#4a2c08', 'center', 800);
  }
  for (const d of level().differences) {
    if (!state.found.has(d.id)) continue;
    const pop = Math.min(1, (state.now - (state.foundAt.get(d.id) ?? 0)) / 0.45);
    drawMarker(d.x, d.y, Math.max(24, d.r - 2), pop);
  }
  for (const m of state.wrongMarks) {
    const a = Math.max(0, 1 - m.t / 0.8);
    ctx.strokeStyle = `rgba(255,72,72,${a})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  if (state.reticle.show && state.screen === 'play') {
    const { x, y } = state.reticle;
    // Breathing double ring — dark under-stroke, white core, accent
    // ticks — readable on snow, sky and night market alike.
    const breathe = 17 + Math.sin(state.now * 4.2) * 1.8;
    for (const [col, w] of [['rgba(16,12,34,0.75)', 5.4], ['#ffffff', 2.8]]) {
      ctx.beginPath();
      ctx.arc(x, y, breathe, 0, Math.PI * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      line(ctx, x + dx * (breathe + 3), y + dy * (breathe + 3),
        x + dx * (breathe + 12), y + dy * (breathe + 12), 'rgba(16,12,34,0.75)', 5);
      line(ctx, x + dx * (breathe + 3), y + dy * (breathe + 3),
        x + dx * (breathe + 12), y + dy * (breathe + 12), '#ffb454', 2.8);
    }
    circ(ctx, x, y, 3, '#ffb454');
    ctx.strokeStyle = 'rgba(16,12,34,0.8)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
  // caption tag
  rr(ctx, x0 + 14, PANEL_Y + 12, side === 0 ? 118 : 86, 30, 15);
  ctx.fillStyle = 'rgba(18,12,34,0.72)';
  ctx.fill();
  txt(ctx, side === 0 ? 'ORIGINAL' : 'THE TWIN', x0 + 14 + (side === 0 ? 59 : 43),
    PANEL_Y + 28, 15, '#ffe9bd', 'center', 800);
  ctx.restore();
}

function drawLens() {
  if (state.screen !== 'play') return;
  if (!state.lensOn && !state.mouse.rightDown) return;
  const hit = panelAt(state.mouse.x, state.mouse.y);
  if (!hit) return;
  const { x: mx, y: my } = state.mouse;
  const R = 98;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(mx, my);
  ctx.scale(zoom, zoom);
  ctx.translate(-mx, -my);
  ctx.translate(PANEL_X[hit.side], PANEL_Y);
  const diffs = hit.side === 1 ? new Set(level().differences.map((d) => d.id)) : new Set();
  PAINTERS[level().id](ctx, diffs);
  for (const d of level().differences) {
    if (state.found.has(d.id)) drawMarker(d.x, d.y, Math.max(24, d.r - 2), 1);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, R - 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle flips to the left near the right edge so it never leaves
  // the frame; a brass collar finishes the grip.
  const dir = mx > W - 190 ? -1 : 1;
  line(ctx, mx + dir * R * 0.68, my + R * 0.68, mx + dir * R * 1.12, my + R * 1.12, '#8a5a34', 15);
  line(ctx, mx + dir * R * 0.8, my + R * 0.8, mx + dir * R * 0.9, my + R * 0.9, '#e8c98a', 16);
  ell(ctx, mx - R * 0.38, my - R * 0.44, 30, 15, 'rgba(255,255,255,0.20)', -0.6);
}

function fmtTime(s) {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

function drawHud() {
  const lv = level();
  // left: scene name
  txt(ctx, `SCENE ${state.levelIndex + 1} OF ${LEVELS.length}`, 32, 30, 15, lv.accent, 'left', 800);
  txt(ctx, lv.name, 32, 62, 31, '#ffffff', 'left', 800, 'Georgia, serif');
  txt(ctx, lv.tagline, 32, 90, 15.5, 'rgba(240,234,255,0.75)', 'left', 500);
  // centre: remaining counter pill + pips
  const left = remaining();
  rr(ctx, 470, 14, 340, 88, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fill();
  // The pill flashes green for a beat after each find.
  const flash = Math.max(0, 1 - (state.now - state.lastFindAt) / 0.55);
  ctx.strokeStyle = flash > 0 ? `rgba(55,224,139,${0.3 + flash * 0.7})` : 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.6 + flash * 2.2;
  ctx.stroke();
  txt(ctx, left === 1 ? '1 LEFT' : `${left} LEFT`, 640, 46, 40, '#ffffff', 'center', 900);
  const total = lv.differences.length;
  const pipW = 26;
  const startX = 640 - ((total - 1) * pipW) / 2;
  for (let i = 0; i < total; i++) {
    const found = i < state.found.size;
    circ(ctx, startX + i * pipW, 84, 8.5, found ? '#37e08b' : 'rgba(255,255,255,0.18)');
    if (found) {
      ctx.strokeStyle = '#0d3b26';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(startX + i * pipW - 4, 84);
      ctx.lineTo(startX + i * pipW - 1, 87.4);
      ctx.lineTo(startX + i * pipW + 4.6, 80.4);
      ctx.stroke();
    }
  }
  // right: timer + score + streak/mistakes
  const danger = state.timeLeft <= 30 && state.screen === 'play';
  const pulse = danger ? 0.72 + 0.28 * Math.sin(state.now * 7) : 1;
  txt(ctx, 'TIME', 1138, 24, 14, 'rgba(240,234,255,0.7)', 'right', 800);
  ctx.save();
  ctx.globalAlpha = pulse;
  txt(ctx, fmtTime(state.timeLeft), 1248, 54, 42, danger ? '#ff6b6b' : '#ffffff', 'right', 900);
  ctx.restore();
  txt(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 1248, 84, 19, '#ffd166', 'right', 800);
  if (state.streak >= 2) txt(ctx, `STREAK x${state.streak}`, 880, 36, 18, '#ffb454', 'left', 800);
  txt(ctx, `Mistakes ${state.mistakes}`, 880, 60, 16, 'rgba(240,234,255,0.8)', 'left', 600);
  txt(ctx, `Hints ${'●'.repeat(state.hintsLeft)}${'○'.repeat(Math.max(0, lv.hints - state.hintsLeft))}`,
    880, 84, 16, '#ffc440', 'left', 700);
  // Smooth timer bar under the clock: drains continuously (not per
  // second), shifts amber then red, and pulses inside the last 30s.
  const frac = Math.max(0, Math.min(1, state.timeLeft / lv.time));
  const barX = 880, barW = 368;
  rr(ctx, barX, 96, barW, 6, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, barX, 96, Math.max(6, barW * frac), 6, 3);
    ctx.fillStyle = state.timeLeft <= 30
      ? `rgba(255,107,107,${pulse})`
      : state.timeLeft <= 60 ? '#ffb454' : '#37e08b';
    ctx.fill();
  }
}

function drawFooter() {
  txt(ctx, 'Click a difference in either postcard · H hint · M magnifier · Arrows + Enter · P pause',
    32, 772, 15.5, 'rgba(240,234,255,0.72)', 'left', 500);
  const y = 748;
  button('hint', 806, y, 104, 40, `Hint (H)`);
  button('lens', 918, y, 104, 40, state.lensOn ? 'Lens on' : 'Lens (M)');
  button('pause', 1030, y, 86, 40, 'Pause');
  button('restart', 1124, y, 60, 40, '↺');
  button('sound', 1192, y, 60, 40, sound.muted ? '✕♪' : '♪');
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(12,8,26,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#2b2148';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,233,189,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

function drawStars(cx, cy, n, size = 30, empty = 'rgba(255,255,255,0.16)') {
  for (let i = 0; i < 3; i++) {
    star(ctx, cx + (i - 1) * (size * 2.1), cy, size, i < n ? '#ffd166' : empty);
    if (i < n) star(ctx, cx + (i - 1) * (size * 2.1), cy, size * 0.55, '#ffe9a8');
  }
}

function drawTitle() {
  txt(ctx, 'SECOND LOOK', 640, 74, 64, '#ffffff', 'center', 900, 'Georgia, serif');
  txt(ctx, 'T W I N   P O S T C A R D S', 640, 122, 21, '#ffb454', 'center', 800);
  txt(ctx, 'Two postcards, almost identical. Hunt every difference before the clock runs out.',
    640, 156, 18, 'rgba(240,234,255,0.85)', 'center', 500);
  const cardW = 288;
  const gap = 20;
  const x0 = (W - (cardW * 4 + gap * 3)) / 2;
  LEVELS.forEach((lv, i) => {
    const x = x0 + i * (cardW + gap);
    const y = 196;
    const locked = i > state.progress.unlocked;
    buttons.push({ id: `scene-${i}`, x, y, w: cardW, h: 392 });
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    rr(ctx, x, y, cardW, 392, 18);
    ctx.fillStyle = locked ? '#241b3e' : '#f7f1e2';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    rr(ctx, x + 12, y + 12, cardW - 24, 272, 10);
    ctx.clip();
    ctx.translate(x + 12, y + 12);
    ctx.scale((cardW - 24) / PANEL_W, 272 / PANEL_H);
    PAINTERS[lv.id](ctx, new Set());
    if (locked) { ctx.fillStyle = 'rgba(18,12,34,0.62)'; ctx.fillRect(0, 0, PANEL_W, PANEL_H); }
    ctx.restore();
    if (locked) {
      txt(ctx, '🔒', x + cardW / 2, y + 140, 44, '#ffffff', 'center', 700);
      txt(ctx, 'LOCKED', x + cardW / 2, y + 186, 19, '#ffe9bd', 'center', 800);
    }
    txt(ctx, `${i + 1}. ${lv.name}`, x + cardW / 2, y + 312, 21, locked ? 'rgba(255,255,255,0.55)' : '#33254d', 'center', 800, 'Georgia, serif');
    txt(ctx, `${lv.differences.length} differences · ${fmtTime(lv.time)} · ${lv.difficulty}`, x + cardW / 2, y + 340, 15.5,
      locked ? 'rgba(255,255,255,0.45)' : '#6b5a8a', 'center', 600);
    // Empty stars stay visible on the cream card stock.
    drawStars(x + cardW / 2, y + 368, state.progress.stars[i], 13,
      locked ? 'rgba(255,255,255,0.18)' : 'rgba(107,90,138,0.28)');
  });
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  button('play', 520, 626, 240, 56, totalStars ? '▶  Continue' : '▶  Play', { primary: true, size: 23 });
  txt(ctx, 'Click a difference in either postcard · Wrong clicks cost 5 seconds · H for a hint · M for the magnifier',
    640, 712, 16.5, 'rgba(240,234,255,0.8)', 'center', 500);
  txt(ctx, 'Keyboard: arrows move the reticle, Enter marks, 1–4 pick a scene, P pauses, R restarts',
    640, 742, 15.5, 'rgba(240,234,255,0.6)', 'center', 500);
  if (totalStars) txt(ctx, `★ ${totalStars} of ${LEVELS.length * 3} stars collected`, 640, 608, 17, '#ffd166', 'center', 700);
}

function drawWin() {
  const { x, y } = overlayCard(680, 560);
  txt(ctx, 'SCENE COMPLETE!', 640, y + 56, 40, '#ffffff', 'center', 900, 'Georgia, serif');
  txt(ctx, level().name, 640, y + 96, 20, level().accent, 'center', 700);
  drawStars(640, y + 150, state.winStars || 1, 34);
  const stats = [
    ['Time left', fmtTime(state.timeLeft)],
    ['Mistakes', String(state.mistakes)],
    ['Hints used', String(state.hintsUsed)],
    ['Best streak', `x${state.bestStreak}`],
    ['Time bonus', `+${state.winBonus || 0}`],
    ['Scene score', state.levelScore.toLocaleString('en-US')],
  ];
  stats.forEach(([k, v], i) => {
    const sx = x + 92 + (i % 3) * 196;
    const sy = y + 216 + Math.floor(i / 3) * 64;
    txt(ctx, k.toUpperCase(), sx, sy, 13.5, 'rgba(240,234,255,0.65)', 'left', 800);
    txt(ctx, v, sx, sy + 28, 27, '#ffffff', 'left', 800);
  });
  txt(ctx, 'What was hiding:', x + 92, y + 356, 16, '#ffd166', 'left', 800);
  level().differences.forEach((d, i) => {
    const sx = x + 92 + (i % 2) * 272;
    const sy = y + 382 + Math.floor(i / 2) * 23;
    if (sy < y + 490) txt(ctx, `✓ ${d.label}`, sx, sy, 14.5, 'rgba(240,234,255,0.88)', 'left', 500);
  });
  const last = state.levelIndex === LEVELS.length - 1;
  button('next', 640 - 196, y + 496, 240, 52, last ? 'Finish ★' : 'Next scene ▶', { primary: true, size: 20 });
  button('replay', 640 + 60, y + 496, 136, 52, 'Replay', { size: 18 });
  button('menu', x + 40, y + 496, 110, 52, 'Menu', { size: 18 });
}

function drawPause() {
  const { y } = overlayCard(460, 380);
  txt(ctx, 'PAUSED', 640, y + 66, 42, '#ffffff', 'center', 900, 'Georgia, serif');
  txt(ctx, `${level().name} · ${remaining()} left · ${fmtTime(state.timeLeft)} on the clock`,
    640, y + 112, 17, 'rgba(240,234,255,0.85)', 'center', 500);
  button('resume', 520, y + 152, 240, 54, '▶  Resume', { primary: true, size: 20 });
  button('restart', 520, y + 222, 240, 50, 'Restart scene', { size: 18 });
  button('menu', 520, y + 286, 240, 50, 'Scene menu', { size: 18 });
}

function drawTimeout() {
  const { y } = overlayCard(560, 400);
  txt(ctx, "TIME'S UP", 640, y + 70, 44, '#ff8a8a', 'center', 900, 'Georgia, serif');
  txt(ctx, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}.`,
    640, y + 122, 18, 'rgba(240,234,255,0.9)', 'center', 500);
  txt(ctx, `You found ${state.found.size} of ${level().differences.length} · Score ${state.score.toLocaleString('en-US')}`,
    640, y + 154, 17, '#ffd166', 'center', 700);
  button('restart', 500, y + 196, 280, 56, '↺  Try again', { primary: true, size: 21 });
  button('menu', 500, y + 270, 280, 50, 'Scene menu', { size: 18 });
  txt(ctx, 'Tip: the magnifier (M) and one careful sweep per corner beat frantic clicking.',
    640, y + 358, 15, 'rgba(240,234,255,0.65)', 'center', 500);
}

function drawComplete() {
  const { y } = overlayCard(640, 480);
  txt(ctx, 'ALL POSTCARDS SOLVED!', 640, y + 72, 38, '#ffffff', 'center', 900, 'Georgia, serif');
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  drawStars(640, y + 140, Math.min(3, Math.round(totalStars / LEVELS.length)), 36);
  txt(ctx, `★ ${totalStars} of ${LEVELS.length * 3} stars`, 640, y + 202, 24, '#ffd166', 'center', 800);
  txt(ctx, `Final score ${state.score.toLocaleString('en-US')}`, 640, y + 244, 22, '#ffffff', 'center', 700);
  txt(ctx, 'Every gull, jar, butterfly and owl accounted for. Sharp eyes!',
    640, y + 290, 17, 'rgba(240,234,255,0.85)', 'center', 500);
  button('again', 470, y + 336, 340, 56, '↺  Play the tour again', { primary: true, size: 20 });
  button('menu', 530, y + 406, 220, 48, 'Scene menu', { size: 18 });
}

function draw() {
  buttons = [];
  backdrop();
  // Inside the last 30 seconds the frame itself breathes red.
  if (state.screen === 'play' && state.timeLeft <= 30 && !state.winAt) {
    const a = 0.1 + 0.09 * (0.5 + 0.5 * Math.sin(state.now * 5.2));
    const g = ctx.createRadialGradient(640, 400, 380, 640, 400, 820);
    g.addColorStop(0, 'rgba(220,50,50,0)');
    g.addColorStop(1, `rgba(220,50,50,${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (state.screen === 'title') {
    drawTitle();
  } else {
    drawHud();
    drawPanel(0);
    drawPanel(1);
    drawLens();
    drawFooter();
    if (state.screen === 'pause') drawPause();
    else if (state.screen === 'win') drawWin();
    else if (state.screen === 'timeout') drawTimeout();
    else if (state.screen === 'complete') drawComplete();
  }
  // particles + floaters above everything in play
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    circ(ctx, p.x, p.y, p.r, p.colour);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    // Ease-out rise with a dark outline, so +points read over any art.
    const k = Math.min(1, f.t / 1.15);
    const rise = (1 - Math.pow(1 - k, 2)) * 52;
    ctx.globalAlpha = Math.max(0, 1 - k * k);
    const size = f.big ? 27 : 20;
    ctx.font = `900 ${size}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(14,26,20,0.75)';
    ctx.strokeText(f.text, f.x, f.y - rise);
    txt(ctx, f.text, f.x, f.y - rise, size, f.bad ? '#ff8a8a' : '#7dffb0', 'center', 900);
  }
  ctx.globalAlpha = 1;
  if (state.toastT > 0) {
    // Fade in fast, hold, fade out — never pops.
    const age = state.toastDur - state.toastT;
    ctx.globalAlpha = Math.min(1, age / 0.16, state.toastT / 0.4);
    ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(state.toast).width + 44;
    const lift = Math.max(0, 1 - age / 0.22) * 8;
    rr(ctx, 640 - w / 2, 716 + lift, w, 40, 20);
    ctx.fillStyle = 'rgba(18,12,34,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,189,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    txt(ctx, state.toast, 640, 737 + lift, 17, '#ffe9bd', 'center', 600);
    ctx.globalAlpha = 1;
  }
}

/* ------------------------------------------------------------------- loop */

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!state.freeze) state.now += dt; // staged screenshots are deterministic
  if (state.screen === 'play' && !state.freeze) {
    if (!state.winAt) {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec >= 1 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        sound.tick(sec <= 5);
      }
      if (state.timeLeft <= 0) { state.timeLeft = 0; timeout(); }
    } else if (state.now >= state.winAt) {
      winLevel();
    }
  }
  // Screenshot staging freezes every transient too, so a staged toast,
  // hint ring or floater is still there when the shutter fires.
  if (!state.freeze) {
    if (state.hintT > 0) state.hintT -= dt;
    if (state.shakeT > 0) state.shakeT -= dt;
    if (state.toastT > 0) state.toastT -= dt;
    for (const m of state.wrongMarks) m.t += dt;
    state.wrongMarks = state.wrongMarks.filter((m) => m.t < 0.85);
    for (const p of state.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
    }
    state.particles = state.particles.filter((p) => p.t < p.life);
    for (const f of state.floaters) f.t += dt;
    state.floaters = state.floaters.filter((f) => f.t < 1.15);
  }
  draw();
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------- screenshot staging */
// ?shot=cover|market|title|win stages a real game state (pre-found markers,
// counter, timer) so screenshots show the actual game, never a mock-up.
function stageShot() {
  const shot = params.get('shot');
  state.freeze = true;
  state.now = 40;
  const preFind = (n) => {
    level().differences.slice(0, n).forEach((d) => {
      state.found.add(d.id);
      state.foundAt.set(d.id, 0);
    });
  };
  if (shot === 'cover') {
    startLevel(0, false);
    preFind(3);
    state.timeLeft = 97;
    state.score = 340;
    state.levelScore = 340;
    state.streak = 2;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    // Stage the moment just after a find: toast naming the change and
    // the +points floater still rising off the twin panel.
    toast('✓ One gull flew away', 2.0);
    state.toastT = 1.6;
    state.floaters.push({ x: PANEL_X[1] + 365, y: PANEL_Y + 56, text: '+120', t: 0.32, big: true });
    state.lastFindAt = state.now - 0.32;
  } else if (shot === 'market') {
    startLevel(1, false);
    preFind(2);
    state.timeLeft = 64;
    state.score = 220;
    state.levelScore = 220;
    state.streak = 2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintTarget = level().differences.find((d) => d.id === 'm-awning');
    state.hintT = 2.8;
    state.lensOn = true;
    state.mouse.x = PANEL_X[1] + 468;
    state.mouse.y = PANEL_Y + 356;
  } else if (shot === 'title') {
    state.progress = { unlocked: 2, stars: [3, 2, 0, 0], best: [0, 0, 0, 0] };
    state.screen = 'title';
  } else if (shot === 'win') {
    startLevel(2, false);
    preFind(level().differences.length);
    state.timeLeft = 58;
    state.mistakes = 2;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.bestStreak = 5;
    state.score = 1180;
    state.levelScore = 940;
    state.winBonus = 116;
    state.winStars = 2;
    state.screen = 'win';
  } else if (shot === 'observatory') {
    startLevel(3, false);
    preFind(6);
    state.timeLeft = 24;
    state.score = 720;
    state.levelScore = 720;
    state.streak = 3;
    state.mistakes = 2;
  }
  // Generic overrides for extra staging: ?shot=cover&scene=1&found=4&time=42
  if (params.has('scene')) {
    const i = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get('scene'))));
    const found = params.has('found') ? Number(params.get('found')) : state.found.size;
    startLevel(i, false);
    preFind(Math.min(found, level().differences.length));
    if (params.has('time')) state.timeLeft = Number(params.get('time'));
    state.toastT = 0; // a staged toast belongs to its own scene only
    state.floaters = [];
    state.lastFindAt = -10;
  }
}

if (shotMode) stageShot();
requestAnimationFrame(frame);
