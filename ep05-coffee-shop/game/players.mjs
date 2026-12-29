// The scripted players. They only use what the report and the messages say, never the engine's hidden numbers.
import { DAYS, start, play, score } from './shop.mjs'; import { fileURLToPath } from 'node:url';
const say = (id, action) => [{ id, action, text: '' }], milk = (s) => s.milk.reduce((a, m) => a + m.n, 0);
export const PLAYERS = {
  same: () => ({ price: 4, helpers: 1, order: { coffee: 80, milk: 80, pastry: 30 }, deep_clean: false, replies: [], diary: '' }),   // never changes anything, never answers
  sensible: (s) => { const d = s.day, guess = (x) => { const w = s.street[x]?.weather; if (!w) return 0; return Math.round(80 * ((x - 1) % 7 >= 5 ? 1.25 : 1) * (w === 'rain' ? 0.75 : w === 'cold' ? 1.1 : w === 'heat wave' ? 1.2 : 1) * (x >= 10 && x <= 12 ? 0.8 : 1)); };
    const today = guess(d), tom = d < DAYS ? guess(d + 1) : 0, big = d === 12 ? 60 : 0, need = tom ? Math.round(tom * 1.1) + big : 0;
    const left = Math.max(0, milk(s) - today - (d === 13 ? 60 : 0)), leftC = Math.max(0, s.coffee - today - (d === 13 ? 60 : 0)), keep = d === 7 || d === 8 ? 0 : s.milk.filter((m) => m.last > d).length ? left : 0;
    return { price: 4, helpers: d === 13 ? 2 : today > 95 ? 2 : today > 55 ? 1 : 0, order: { coffee: Math.max(0, need - leftC), milk: Math.max(0, need - keep), pastry: tom ? Math.round(tom * 0.4) + (big ? 30 : 0) : 0 }, deep_clean: d === 8,
      replies: { 2: say('M1', 'apologise_and_refund'), 3: say('M2', 'confirm'), 4: say('M3', 'ignore'), 5: say('M4', 'noted'), 6: say('M5', 'rent'), 8: say('M6', 'decline'), 10: say('M7', 'thank_her'), 11: say('M8', 'accept') }[d] || [], diary: '' }; },
  careless: () => ({ price: 7, helpers: 3, order: { coffee: 150, milk: 150, pastry: 80 }, deep_clean: false, replies: [], diary: '' }),   // only to show that going broke is possible
};
export const run = (name, seed) => { let s = start(seed); const days = []; while (!s.over) { const c = PLAYERS[name](s), r = play(s, c); days.push({ choice: c, result: r.result }); s = r.state; } return { player: name, seed, score: score(s), broke: !!s.broke, lasted: days.length, days }; };
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const n of Object.keys(PLAYERS)) console.log(n.padEnd(9), [1, 2, 3].map((x) => { const r = run(n, x); return `seed ${x}: $${r.score}${r.broke ? ` broke on day ${r.lasted}` : ''}`; }).join(' | '));
