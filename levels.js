// Every level is the same bike with a twitchier balance point. Every fifth is a hard one, then it eases off again.
import { hard } from './meta.js';
export function level(n) {
  const tip = Math.min(2.4, 1.6 + .02 * (n - 1) + (hard(n) ? .2 : 0)), one = Math.min(400, Math.round((40 + 12 * (n - 1)) * (hard(n) ? 1.25 : 1)));
  return { n, tip, one, two: Math.round(one * 1.8), three: one * 3 };
}
export const stars = (L, score) => score >= L.three ? 3 : score >= L.two ? 2 : score >= L.one ? 1 : 0;
