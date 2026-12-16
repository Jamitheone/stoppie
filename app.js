const cv = document.getElementById('c'), g = cv.getContext('2d');
let W = 0, H = 0, model = newModel(), holding = false, last = 0, tick = 0;
let best = +(localStorage.getItem('stoppie.best') || 0);
const keys = new Set();
function resize() { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', resize); resize();
function down() { if (model.over) model = newModel(); holding = true; }
function up() { holding = keys.size > 0; }
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); down(); });
addEventListener('pointerup', () => { holding = keys.size > 0; }); addEventListener('pointercancel', () => { holding = false; });
addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); keys.add(e.code); down(); } else if (e.code === 'Enter' && model.over) model = newModel(); });
addEventListener('keyup', (e) => { keys.delete(e.code); up(); });
function wheel(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#000'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); }
function rr(x, y, w, h, r, c) { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fillStyle = c; g.fill(); }
function draw() {
  g.fillStyle = '#171a29'; g.fillRect(0, 0, W, H);
  const s = Math.min(W / 360, H / 640, 2), cx = W / 2, cy = H * 0.6;
  // HUD
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `bold ${34 * s}px Menlo,monospace`; g.fillText(Math.floor(model.score), cx, H * 0.12 + 10);
  g.fillStyle = '#ffa500'; g.font = `bold ${22 * s}px Menlo,monospace`; g.fillText(model.over ? `CRASH  best ${best}` : 'x' + multiplier(model), cx, H * 0.17 + 10);
  const bx = W * 0.1, bw = W * 0.8, by = H * 0.24;
  g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.roundRect(bx, by, bw, 14, 7); g.fill();
  g.fillStyle = inZone(model) ? '#34c759' : balance(model) < 0.2 ? '#ff3b30' : '#ffcc00'; g.beginPath(); g.roundRect(bx, by, Math.max(bw * balance(model), 1), 14, 7); g.fill();
  g.fillStyle = '#fff'; g.font = `${Math.min(16 * s, W / 26)}px Menlo,monospace`; g.fillText(model.over ? 'tap or space to restart' : 'hold: wheelie   release: stoppie', cx, H * 0.9);
  // ground + bike, pivot at rear contact like the scene (centre of bike)
  g.fillStyle = '#888'; g.fillRect(0, cy + 42 * s + 24 * s - 24 * s, W, 6 * s);
  g.save(); g.translate(cx, cy); g.rotate(-model.angle); g.scale(s, s);
  wheel(-55, 0, 24); wheel(55, 0, 24); rr(0, -22, 90, 18, 8, '#ff9500'); rr(-8, -58, 20, 40, 8, '#00e5ff'); g.restore();
}
function frame(t) { const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 0; last = t; tick++;
  const was = model.over; step(model, dt, holding);
  if (model.over && !was) { best = Math.max(best, Math.floor(model.score)); localStorage.setItem('stoppie.best', best); }
  draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__stoppie = { get model() { return model; }, get tick() { return tick; } };
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
