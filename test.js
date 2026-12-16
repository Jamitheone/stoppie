// node test.js : engine rules match GameModel.swift
const a = require('assert'), E = require('./engine.js');
let m = E.newModel(); for (let i = 0; i < 600; i++) E.step(m, 1 / 60, false); a(m.over && m.angle < 0, 'release forever = stoppie crash');
m = E.newModel(); for (let i = 0; i < 600; i++) E.step(m, 1 / 60, true); a(m.over && m.angle > 0, 'hold forever = wheelie crash');
// bang-bang feathering should score and chain streak
m = E.newModel(); let hold = true;
for (let i = 0; i < 60 * 20 && !m.over; i++) { if (m.angle > 0.7) hold = false; if (m.angle < -0.7) hold = true; E.step(m, 1 / 60, hold); }
a(m.score > 0, 'scored'); const s = m.score; E.step(m, 1 / 60, true); if (m.over) a(m.score === s);
const o = E.newModel(); o.over = true; E.step(o, 1, true); a(o.angle === 0, 'over is frozen');
console.log('ENGINE OK score=' + Math.round(m.score) + ' streak=' + m.streak);
