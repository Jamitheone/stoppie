// node levels.test.mjs : every level can be won, and the first ones forgive a slow thumb.
import assert from 'node:assert'; import { createRequire } from 'node:module'; import { level, stars } from './levels.js';
const E = createRequire(import.meta.url)('./engine.js');
const run = (L, lag) => { const m = E.newModel(L.tip), q = Array(lag).fill(true); let hold = true; for (let i = 0; i < 60 * 90 && !m.over && m.score < L.three; i++) { const a = m.angle + .25 * m.omega; if (a > .55) hold = false; if (a < -.55) hold = true; q.push(hold); E.step(m, 1 / 60, q.shift()); } return stars(L, m.score); };
for (let n = 1; n <= 80; n++) assert(run(level(n), 6) === 3, `level ${n} not winnable with 100 ms reactions`);
for (let n = 1; n <= 10; n++) assert(run(level(n), 12) >= 1, `level ${n} too strict for a slow thumb`);
console.log('stoppie levels OK, 80 winnable');
