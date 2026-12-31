// Port of Stoppie/GameModel.swift. Same constants and rules.
const LIMIT = 1.2, ZONE = [0.35, 1.0];
function newModel(tip = 1.6) { return { tip, angle: 0, omega: 0, score: 0, streak: 0, over: false, lastSide: 0 }; }
const multiplier = (m) => m.streak + 1;
const balance = (m) => Math.max(0, 1 - Math.abs(m.angle) / LIMIT);
const inZone = (m) => Math.abs(m.angle) >= ZONE[0] && Math.abs(m.angle) <= ZONE[1];
function step(m, dt, holding) {
  if (m.over) return m;
  const alpha = (holding ? 3.2 : -3.2) + m.tip * m.angle - 1.4 * m.omega;
  m.omega += alpha * dt; m.angle += m.omega * dt;
  if (Math.abs(m.angle) >= LIMIT) { m.over = true; return m; }
  const side = m.angle > 0 ? 1 : -1;
  if (inZone(m)) {
    m.score += 10 * multiplier(m) * dt;
    if (m.lastSide !== 0 && side !== m.lastSide) m.streak = Math.min(4, m.streak + 1);
    m.lastSide = side;
  }
  return m;
}
if (typeof module !== 'undefined') module.exports = { newModel, step, multiplier, balance, inZone, LIMIT };
