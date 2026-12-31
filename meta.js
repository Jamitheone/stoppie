// Levels, stars, surprise boxes and looks. The top half is pure math (node tests it), the bottom half is the menu.
// No money anywhere: boxes come only from playing, the odds are on screen, and a dry spell always ends.
export const TIERS = { common: { p: .62, dup: 5, price: 40 }, rare: { p: .27, dup: 15, price: 120 }, epic: { p: .09, dup: 40, price: 300 }, legend: { p: .02, dup: 120, price: 700 } };
export const METER = 100, RARE_BY = 5, EPIC_BY = 20;
const ORDER = Object.keys(TIERS);
export const fresh = () => ({ level: 1, stars: {}, best: 0, coins: 0, meter: 0, boxes: 0, looks: [0], wear: 0, dryRare: 0, dryEpic: 0, day: '', days: 0, mute: false });
export function load(text, count) { // a damaged save must never brick the game
  const s = fresh(); let j; try { j = JSON.parse(text); } catch { return s; } if (!j || typeof j !== 'object') return s;
  for (const k of ['level', 'best', 'coins', 'meter', 'boxes', 'dryRare', 'dryEpic', 'days']) if (Number.isFinite(j[k]) && j[k] >= 0) s[k] = Math.floor(j[k]);
  s.level = Math.max(1, s.level); s.day = typeof j.day === 'string' ? j.day : ''; s.mute = !!j.mute;
  if (Array.isArray(j.looks)) s.looks = [...new Set([0, ...j.looks.filter((i) => Number.isInteger(i) && i >= 0 && i < count)])];
  if (s.looks.includes(j.wear)) s.wear = j.wear;
  if (j.stars && typeof j.stars === 'object') for (const [k, v] of Object.entries(j.stars)) if (+k >= 1 && v >= 1 && v <= 3) s.stars[+k] = Math.floor(v);
  return s;
}
export const hard = (n) => n % 5 === 0;
export function daily(s, today) { if (s.day === today) return false; s.day = today; s.days++; s.boxes++; if (s.days % 7 === 0) s.dryEpic = EPIC_BY - 1; return true; } // a missed day costs nothing
export function finish(s, level, stars, score) { // level 0 = endless
  const out = { coins: 0, newStars: 0, boxes: 0, record: score > s.best }; if (out.record) s.best = score;
  if (level && stars) { out.newStars = Math.max(0, stars - (s.stars[level] || 0)); out.coins = out.newStars * 5; s.stars[level] = Math.max(stars, s.stars[level] || 0); if (level === s.level) s.level++; }
  s.coins += out.coins; s.meter += 20 + 15 * stars + Math.min(15, Math.floor(score / 40));
  while (s.meter >= METER) { s.meter -= METER; s.boxes++; out.boxes++; } return out;
}
export function openBox(s, looks, rand) {
  if (s.boxes < 1) return null; s.boxes--; let r = rand(), t = 0; while (t < 3 && r >= TIERS[ORDER[t]].p) r -= TIERS[ORDER[t++]].p;
  if (s.dryEpic >= EPIC_BY - 1) t = Math.max(t, 2); else if (s.dryRare >= RARE_BY - 1) t = Math.max(t, 1);
  s.dryRare = t >= 1 ? 0 : s.dryRare + 1; s.dryEpic = t >= 2 ? 0 : s.dryEpic + 1;
  const tier = ORDER[t], all = looks.map((l, i) => i).filter((i) => looks[i].tier === tier), missing = all.filter((i) => !s.looks.includes(i));
  const pool = missing.length && rand() < .7 ? missing : all, look = pool[Math.floor(rand() * pool.length)], isNew = !s.looks.includes(look), coins = isNew ? 0 : TIERS[tier].dup;
  if (isNew) s.looks.push(look); s.coins += coins; return { tier, look, isNew, coins };
}
export function buy(s, looks, i) { const c = TIERS[looks[i].tier].price; if (s.looks.includes(i) || s.coins < c) return false; s.coins -= c; s.looks.push(i); return true; }

// ---------- sound: a few soft tones, never stops the player's own music
let ac; const audio = () => { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* no audio, play silent */ } };
export function tone(s, notes, gap = .07, type = 'triangle', vol = .12) {
  if (s.mute || !ac || ac.state !== 'running') return; notes.forEach((f, i) => { const t = ac.currentTime + i * gap, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + .25); });
}

// ---------- menu
const CSS = `
#menu{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(to top,var(--bg) 45%,transparent);padding:max(16px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));font:17px/1.4 ui-rounded,"SF Pro Rounded",-apple-system,system-ui,sans-serif;color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}
#menu[hidden]{display:none}#menu>div{width:100%;max-width:420px;margin-top:auto}
#menu h1{font-size:clamp(38px,11vw,60px);line-height:.95;letter-spacing:-.04em;margin:0 0 10px;font-weight:800}#menu p{margin:0 0 14px;text-wrap:pretty}
#menu button{font:inherit;font-weight:700;color:var(--ink);background:#ffffff1f;border:0;border-radius:14px;min-height:48px;min-width:48px;padding:10px 16px;touch-action:manipulation;cursor:pointer}
#menu button.go{display:block;width:100%;background:var(--hot);color:var(--on);font-size:21px;min-height:60px;margin:0 0 10px}#menu button:disabled{opacity:.4}#menu button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
#menu .row{display:flex;gap:10px;align-items:center;margin:0 0 12px}#menu .row>.grow{flex:1;text-align:center;font-weight:700}
#menu .stars{font-size:32px;letter-spacing:6px;color:var(--gold)}#menu .off{opacity:.28}
#menu .bar{height:12px;border-radius:6px;background:#ffffff26;overflow:hidden;margin:0 0 6px}#menu .bar i{display:block;height:100%;background:var(--gold);transition:width .6s}
#menu small{display:block;font-size:14px;opacity:.85;margin:0 0 12px}
#menu .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}#menu .grid button{padding:8px 2px;font-size:12px;line-height:1.2;border:2px solid transparent}#menu .grid button[aria-pressed=true]{border-color:var(--ink)}
#menu .dot{display:block;width:34px;height:34px;border-radius:50%;margin:0 auto 6px}#menu .won{width:96px;height:96px;margin:0 auto 12px;box-shadow:0 0 0 10px #ffffff1f}
@media (prefers-reduced-motion:no-preference){#menu .won{animation:pop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{from{transform:scale(.2)}}}
@media (prefers-reduced-motion:reduce){#menu .bar i{transition:none}}`;
export function menu({ key, title, how, looks, goal, play, wear, after = '' }) {
  let raw = null; try { raw = localStorage.getItem(key); } catch { /* private window */ }
  const s = load(raw, looks.length), save = () => { try { localStorage.setItem(key, JSON.stringify(s)); } catch { /* progress just does not stick */ } };
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = document.createElement('section'); el.id = 'menu'; const box = document.createElement('div'); el.append(box); document.body.append(el);
  addEventListener('pointerdown', audio, true); addEventListener('touchend', audio, true); addEventListener('keydown', audio, true);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const stars = (n) => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<span class="${i <= n ? '' : 'off'}">★</span>`).join('')}</div>`;
  const meter = () => `<div class="bar"><i style="width:${s.meter}%"></i></div><small>${s.boxes ? `${s.boxes} surprise box${s.boxes > 1 ? 'es' : ''} to open` : `Surprise box ${s.meter}% full`} · ${s.coins} coins</small>`;
  const iphone = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  let pick = s.level, gift = false, keyed = false; addEventListener('keydown', () => { keyed = true; }, true); addEventListener('pointerdown', () => { keyed = false; }, true);
  function show(html, on) { box.innerHTML = html; el.hidden = false; el.scrollTop = 0; const ready = performance.now() + 350; // the tap that ended the run must not press a button
    for (const b of box.querySelectorAll('button')) b.onclick = () => { if (performance.now() < ready) return; tone(s, [520], 0); on(b.dataset.a, b); }; if (keyed) box.querySelector('.go')?.focus({ preventScroll: true }); }
  const go = (level) => { el.hidden = true; play(level); };
  const act = (a) => ({ play: () => go(pick), endless: () => go(0), prev: () => { pick = Math.max(1, pick - 1); home(); }, next: () => { pick = Math.min(s.level, pick + 1); home(); }, box: open, looks: closet, home, mute: () => { s.mute = !s.mute; save(); home(); } })[a]?.();
  const boxBtn = () => s.boxes ? `<button class="go" data-a="box">Open surprise box</button>` : '';
  function home() {
    if (daily(s, today())) { gift = true; save(); }
    show(`<h1>${title}</h1><p>${how}</p>${gift && s.boxes ? '<p><b>Daily gift: a free box.</b></p>' : ''}<div class="row"><button data-a="prev" aria-label="Previous level" ${pick < 2 ? 'disabled' : ''}>‹</button><div class="grow">Level ${pick}${hard(pick) ? ' · Hard' : ''}<br>${goal(pick)}${stars(s.stars[pick] || 0)}</div><button data-a="next" aria-label="Next level" ${pick >= s.level ? 'disabled' : ''}>›</button></div>
    <button class="go" data-a="play">Play level ${pick}</button>${meter()}<div class="row"><button data-a="${s.boxes ? 'box' : 'looks'}" class="grow">${s.boxes ? 'Open box' : 'Looks'}</button><button data-a="endless" class="grow">Endless</button><button data-a="mute" aria-label="Sound ${s.mute ? 'off' : 'on'}">${s.mute ? '🔇' : '🔊'}</button></div>${iphone ? '<small>On iPhone: tap Share, then Add to Home Screen, to play full screen and keep your progress.</small>' : ''}${after}`, act);
  }
  function open() {
    const r = openBox(s, looks, Math.random); if (!r) return home(); gift = false; if (r.isNew) { s.wear = r.look; wear(looks[r.look]); } save();
    tone(s, { common: [440, 554], rare: [440, 554, 659], epic: [440, 554, 659, 880], legend: [440, 554, 659, 880, 1109, 1319] }[r.tier], .09); const l = looks[r.look];
    show(`<div style="text-align:center"><span class="dot won" style="background:${l.color}"></span><h1>${l.name}</h1><p>${r.tier[0].toUpperCase() + r.tier.slice(1)}. ${r.isNew ? 'New look, and you are wearing it.' : `You have this one, so take ${r.coins} coins.`}</p></div>${boxBtn()}<button class="go" data-a="play">Play level ${pick}</button><div class="row"><button class="grow" data-a="looks">Looks ${s.looks.length} of ${looks.length}</button><button class="grow" data-a="home">Home</button></div>`, act);
  }
  function closet() {
    show(`<h1>Looks</h1><p>${s.looks.length} of ${looks.length} · ${s.coins} coins. Coins buy any look you are missing.</p><div class="grid">${looks.map((l, i) => { const own = s.looks.includes(i), c = TIERS[l.tier].price; return `<button data-a="look" data-i="${i}" aria-pressed="${s.wear === i}" ${own || s.coins >= c ? '' : 'disabled'}><span class="dot" style="background:${l.color}"></span>${l.name}<br>${own ? (s.wear === i ? 'On' : 'Wear') : `${c} coins`}</button>`; }).join('')}</div><small>Each box: 62% common, 27% rare, 9% epic, 2% legend. Rare or better at least every ${RARE_BY}th box, epic or better at least every ${EPIC_BY}th. Boxes come from playing, never from money.</small><button class="go" data-a="home">Done</button>`,
      (a, b) => { if (a !== 'look') return act(a); const i = +b.dataset.i; if (!s.looks.includes(i) && !buy(s, looks, i)) return; s.wear = i; wear(looks[i]); save(); closet(); });
  }
  function done(level, n, score, line, near) {
    const r = finish(s, level, n, score); save(); if (level && n) pick = Math.min(s.level, level + 1); else if (level) pick = level;
    tone(s, n ? [523, 659, 784, 1047].slice(0, n + 1) : [300, 220], .1);
    show(`<h1>${level ? (n ? `Level ${level} clear` : near ? 'So close' : 'Not this time') : (r.record ? 'New best' : 'Nice run')}</h1>${level ? stars(n) : ''}<p>${line}${near ? ` <b>${near}</b>` : ''}</p>${r.newStars ? `<p>+${r.coins} coins</p>` : ''}${boxBtn()}<button class="go" data-a="${level ? 'play' : 'endless'}">${level ? (n ? `Play level ${pick}` : 'Try again') : 'Run again'}</button>${meter()}<div class="row">${level && n && n < 3 ? `<button class="grow" data-a="again">Get 3 stars</button>` : ''}<button class="grow" data-a="home">Home</button></div>`, (a) => a === 'again' ? go(level) : act(a));
  }
  wear(looks[s.wear]); home(); return { s, done, home, tone: (...a) => tone(s, ...a) };
}
