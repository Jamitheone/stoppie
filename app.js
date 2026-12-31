import { level as levelInfo, stars } from './levels.js';
import { menu } from './meta.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
let W = 0, H = 0, model = newModel(), holding = false, last = 0, tick = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOKS = [['Tangerine', 'common', '#ff9500'], ['Racing blue', 'common', '#2f7bff'], ['Lime', 'common', '#7ed957'], ['Red', 'common', '#ff4133'], ['Silver', 'common', '#c3cad6'], ['Sand', 'common', '#e0b878'], ['Hot pink', 'rare', '#ff4fa3'], ['Mint', 'rare', '#5fe8b8'], ['Violet', 'rare', '#a274ff'], ['Volt', 'epic', '#d6ff3f'], ['Ice', 'epic', '#a5f2ff'], ['Solid gold', 'legend', '#ffd23f']].map(([name, tier, color]) => ({ name, tier, color }));
let paint = '#ff9500', L = null, playing = false, ready = false, paused = false, shake = 0, sparks = [], wait = 0;
const keys = new Set();
function resize() { const d = Math.min(devicePixelRatio || 1, 3); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', resize); resize();
const ui = menu({ key: 'stoppie', title: 'Stoppie', how: 'Hold for a wheelie, let go for a stoppie. Swing between the two to build your streak. Do not flip.', looks: LOOKS, after: '<small><a style="color:inherit" href="https://thestaleysocial.com/tracker-kit" target="_blank" rel="noopener">Tracker Kit, free</a></small>',
  goal: (n) => { const l = levelInfo(n); return `${l.one}, ${l.two}, ${l.three} points`; }, play: start, wear: (l) => { paint = l.color; } });
if (!ui.s.best) { try { ui.s.best = Math.floor(+localStorage.getItem('stoppie.best')) || 0; } catch { /* no old score */ } }
function start(n) { L = n ? levelInfo(n) : null; model = newModel(L ? L.tip : 1.6); playing = true; ready = false; paused = false; holding = false; keys.clear(); sparks = []; shake = 0; }
function down() { if (!playing || model.over) return; paused = false; ready = true; holding = true; }
function up() { holding = keys.size > 0; }
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); down(); });
cv.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // no iPhone magnifier or double-tap zoom while holding
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', () => { keys.clear(); holding = false; }); addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && ready && !model.over) { paused = true; holding = false; } });
addEventListener('keydown', (e) => { if ((e.code === 'Space' || e.code === 'ArrowUp') && playing) { e.preventDefault(); keys.add(e.code); down(); } });
addEventListener('keyup', (e) => { keys.delete(e.code); up(); });
function burst(n, color) { if (calm) return; for (let i = 0; i < n; i++) sparks.push({ x: 0, y: 0, vx: (Math.random() - .5) * 420, vy: -Math.random() * 360, t: .7, color }); }
function ended() { const sc = Math.floor(model.score), n = L ? stars(L, sc) : 0, next = L && [L.one, L.two, L.three][n], gap = next - sc;
  playing = false; model = newModel(); ui.done(L ? L.n : 0, n, sc, `${sc} points.`, L && n < 3 && gap <= Math.max(15, next * .25) ? `${gap} more for ${n ? 'the next star' : 'the first star'}.` : ''); }
function wheel(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#000'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); }
function rr(x, y, w, h, r, c) { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fillStyle = c; g.fill(); }
function draw() {
  g.fillStyle = '#171a29'; g.fillRect(0, 0, W, H); if (!playing) { const wide = W > H, b = Math.min(W / 360, H / 640, 2) * .8; return drawBike(b, wide ? W * .87 : W / 2, wide ? H * .5 : Math.max(75 * b, H * .13)); }
  g.save(); if (shake > 0) g.translate((Math.random() - .5) * shake * 24, (Math.random() - .5) * shake * 24);
  const s = Math.min(W / 360, H / 640, 2), cx = W / 2, cy = H * 0.6;
  // HUD
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `bold ${34 * s}px Menlo,monospace`; g.fillText(Math.floor(model.score), cx, H * 0.12 + 10);
  g.fillStyle = '#ffa500'; g.font = `bold ${22 * s}px Menlo,monospace`; g.fillText(model.over ? 'CRASH' : 'x' + multiplier(model), cx, H * 0.12 + 10 + 28 * s);
  const bx = W * 0.1, bw = W * 0.8, by = H * 0.12 + 10 + 64 * s;
  g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.roundRect(bx, by, bw, 14, 7); g.fill();
  g.fillStyle = inZone(model) ? '#34c759' : balance(model) < 0.2 ? '#ff3b30' : '#ffcc00'; g.beginPath(); g.roundRect(bx, by, Math.max(bw * balance(model), 1), 14, 7); g.fill();
  g.fillStyle = '#fff'; g.font = `${Math.min(16 * s, W / 26)}px Menlo,monospace`; g.fillText(paused ? 'paused, hold to go on' : !ready ? 'touch and hold to start' : model.over ? '' : 'hold: wheelie   release: stoppie', cx, H * 0.9);
  if (L) { const n = stars(L, model.score); g.textAlign = 'center'; g.font = `${20 * s}px system-ui`; for (let i = 0; i < 3; i++) { g.globalAlpha = i < n ? 1 : .3; g.fillStyle = '#ffd23f'; g.fillText('★', cx + (i - 1) * 30 * s, H * .12 + 10 + 54 * s); } g.globalAlpha = 1; }
  drawBike(s, cx, cy);
  for (const p of sparks) { g.globalAlpha = Math.max(0, p.t); g.fillStyle = p.color; g.fillRect(cx + p.x, cy + p.y, 6, 6); } g.globalAlpha = 1; g.restore();
}
function drawBike(s, cx, cy) {
  // ground + bike, pivot at rear contact like the scene (centre of bike)
  if (playing) { g.fillStyle = '#888'; g.fillRect(0, cy + 42 * s + 24 * s - 24 * s, W, 6 * s); }
  g.save(); g.translate(cx, cy); g.rotate(-model.angle); g.scale(s, s);
  wheel(-55, 0, 24); wheel(55, 0, 24); rr(0, -22, 90, 18, 8, paint); rr(-8, -58, 20, 40, 8, '#00e5ff'); g.restore();
}
function frame(t) { const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 0; last = t; tick++;
  if (playing) {
    const was = model.over, streak = model.streak, had = L ? stars(L, model.score) : 0;
    if (ready && !paused) step(model, dt, holding);
    if (model.streak > streak) { ui.tone([440 + 110 * model.streak], 0); burst(10, paint); }
    if (L && stars(L, model.score) > had) { ui.tone([784, 1047], .08); burst(24, '#ffd23f'); }
    if (model.over && !was) { ui.tone([180, 120], .08, 'square', .06); if (!calm) shake = .5; if (navigator.vibrate) navigator.vibrate(60); wait = .8; }
    if (model.over && (wait -= dt) <= 0) ended();
  }
  shake = Math.max(0, shake - dt); for (const p of sparks) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; } sparks = sparks.filter((p) => p.t > 0);
  draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__stoppie = { get model() { return model; }, get tick() { return tick; }, get playing() { return playing; }, get ready() { return ready; }, get paused() { return paused; } };
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
