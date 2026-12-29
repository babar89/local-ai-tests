// node check.mjs    needs Node.js 18 or newer, nothing to install, no internet, no graphics card. Takes about a second.
// It plays every saved choice through the rules again and compares money, customers and all other results of every day.
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import { isDeepStrictEqual as same } from 'node:util';
import * as shop from './game/shop.mjs'; import { run } from './game/players.mjs'; import { JOBS } from './other-tests/jobs.mjs'; import { NUMBERS, D, Q, R, H } from './video-numbers.mjs';
const at = (f) => new URL(f, import.meta.url), file = (f) => fs.readFileSync(at(f), 'utf8'), rows = (f) => file(f).split('\n').filter(Boolean).map((l) => JSON.parse(l));
let total = 0, failed = 0; const ok = (good, what) => { total++; if (!good) { failed++; console.log('   DOES NOT MATCH:', what); } return good; };
const money = (x) => '$' + x.toFixed(2);

console.log('1. The rules');
for (const [f, limit] of [['game/frozen-8192.json', 8192], ['game/frozen-2048.json', 2048]]) {
  const sha = createHash('sha256').update(fs.readFileSync(at('game/shop.mjs'))).update(`${limit}|1000`).digest('hex');
  console.log(ok(JSON.parse(file(f)).sha256 === sha, f) ? `   shop.mjs is the file whose fingerprint was saved for the runs with the ${limit} limit` : '');
}

console.log('\n2. Every saved game, played again from the models\' own answers');
for (const dir of ['game-1-in-the-video', 'games-2-and-3', 'unfinished-4-loops', 'dropped-2048-limit', 'two-day-trial']) {
  console.log(`   ${dir}`);
  for (const name of fs.readdirSync(at(`games/${dir}/`)).filter((x) => x.endsWith('.jsonl')).sort()) {
    const g = rows(`games/${dir}/${name}`), before = failed; let s = shop.start(g[0].seed), customers = 0;
    for (const r of g) {
      const where = `${dir}/${name} day ${r.day}`;
      ok(r.day === s.day && r.report === shop.report(s), `${where}: the morning report`);
      const got = shop.read(r.tries.at(-1).content), old = dir === 'two-day-trial' && r.fallback && got.repaired;
      if (old) console.log(`     KNOWN DIFFERENCE, ${name} day ${r.day}: the last bracket was missing, and the reader of the trial could not read that. We fixed the reader after the trial.`);
      else ok(r.fallback ? !got.choice : same(got.choice, r.choice), `${where}: the choice read from the answer`);
      const p = shop.play(s, r.choice); ok(same(JSON.parse(JSON.stringify(p.result)), r.result), `${where}: money, customers and events`); s = p.state; customers += r.result.served;
    }
    const end = s.broke ? `broke on day ${g.length}` : s.over ? money(shop.score(s)) : `stopped after day ${g.length} with ${money(s.cash)}`;
    console.log(`     ${name.replace('.jsonl', '').padEnd(24)} ${String(g.length).padStart(2)} days  ${String(customers).padStart(5)} served  ${end.padEnd(36)} ${failed === before ? 'matches' : 'DOES NOT MATCH'}`);
  }
}

console.log('\n3. The scripted players (no AI)');
const scripted = JSON.parse(file('games/scripted/scripted-players.json'));
for (const [n, v] of Object.entries(scripted)) { const g = [1, 2, 3].map((x) => run(n, x)); const good = ok(same(g.map((x) => x.score), v.final) && same(g.map((x) => x.days.map((d) => d.result.cash)), v.cash_by_day), n); console.log(`   ${n.padEnd(10)} ${g.map((x) => x.broke ? `broke on day ${x.lasted}` : money(x.score)).join(' | ').padEnd(50)} ${good ? 'matches' : ''}`); }

console.log('\n4. Hotel, lease and strict rules: scored again from the saved answers');
const res = rows(R), jobs = res.filter((r) => /^job\|/.test(r.key)), score = {};
for (const r of jobs) {
  const j = JOBS[r.test].make(r.try - 1); let g;
  if (r.test === 'hotel') {
    const T = JSON.parse(file(`${H}${r.setup === 'qwen4' ? 'qwen4' : `dory-${r.setup.at(-1)}-loop${r.setup.at(-1) === '1' ? '' : 's'}`}-try-${r.try}.json`));
    for (const st of T.trace) for (const c of st.calls) { let out; try { out = j.fns[c.name](JSON.parse(c.args || '{}')); } catch (e) { out = { error: e.message }; } ok(same(JSON.parse(JSON.stringify(out)), c.result), `${r.key}: tool result ${c.name}`); }
    ok(same(T.task, JSON.parse(JSON.stringify(j.messages))), `${r.key}: same task`); g = j.grade();
  } else g = j.grade(r.content);
  ok(g.right === r.right && g.pass === r.pass, `${r.key}: score`); ((score[r.setup] ??= {})[r.test] ??= []).push(`${g.right}/${g.of}`);
}
for (const [k, v] of Object.entries(score)) console.log(`   ${k.padEnd(8)}`, Object.entries(v).map(([t, x]) => `${t} ${x.join(' ')}`).join('  |  '));

console.log('\n5. Every number in the video');
const d1 = rows(D), q1 = rows(Q), ctx = { shop, same: run('same', 1), d: (i) => d1[i - 1], q: (i) => q1[i - 1], r: (i) => res[i - 1] }; let tested = 0, open = [];
for (const [time, what, , test] of NUMBERS) { if (!test) { open.push(`${time} ${what}`); continue; } let good = false; try { good = !!test(ctx); } catch {} tested++; ok(good, `${time} ${what}`); }
console.log(`   ${tested} tested. Not tested here: ${open.join('; ')}`);

console.log(`\n${total} checks, ${failed} failed`);
console.log('This shows that the sums are right for the saved answers. It cannot show that the models wrote those answers. For that, run the models yourself.');
process.exit(failed ? 1 : 0);
