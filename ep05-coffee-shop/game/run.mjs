// The program that played the games, cleaned for publishing: our folder paths are placeholders in <...>, and the settings of two other models that are not part of this test were removed.
// node run.mjs full   one model on the card at a time. Resumable: finished days are replayed from the saved answers.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import http from 'node:http';
import { createHash } from 'node:crypto'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { DAYS, PROMPT, start, report, read, play, score } from './shop.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), [mode = 'full'] = process.argv.slice(2);
const RUNS = path.join(HERE, '../runs', ...(mode === 'smoke' ? ['smoke'] : [])); fs.mkdirSync(RUNS, { recursive: true });
const BUDGET = 8192, ANSWER = 1000, LAST = mode === 'smoke' ? 2 : DAYS;
const BAS = '<folder of Basalt 0.7.0>', BENCH = '<folder with dory-server.sh>';
const dory = (k) => ({ name: `Dory 2.0 4B, ${k} loops`, quant: 'BF16', engine: "Nvidia's llama.cpp branch, WSL", port: 8124, id: 'dory', body: { temperature: 1, top_p: 0.95 }, exe: 'wsl.exe',
  args: (log) => ['-d', 'Ubuntu', '--', 'bash', `${BENCH}/dory-server.sh`, String(k), '32768', log.replace(/\\/g, '/'), 'per_loop'] });
const SETUPS = {   // sampling = each maker's own advice, as used on this PC before
  'dory-k2': dory(2), 'dory-k4': dory(4),
  qwen4: { name: 'Qwen4 35B-A3B', quant: 'NVFP4', engine: 'Basalt 0.7', port: 8080, id: 'Qwen4-35B-A3B', body: { temperature: 1, top_p: 0.95 }, exe: `${BAS}/bin/basalt.exe`, cwd: BAS,
    args: () => ['serve', '--config', path.join(HERE, '../settings/basalt_config.json'), '--python', `${BAS}/.venv/Scripts/python.exe`], env: { PATH: `${BAS}/.venv/Lib/site-packages/nvidia/cu13/bin/x86_64;${process.env.PATH}` } },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { const l = `[${new Date().toLocaleTimeString('en-GB')}] ${s}`; console.log(l); fs.appendFileSync(path.join(RUNS, 'run.log'), l + '\n'); };
const vram = () => +execFileSync('nvidia-smi', ['--query-gpu=memory.used', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }).trim();

// the rules and limits are frozen at the first model run
const hash = createHash('sha256').update(fs.readFileSync(path.join(HERE, 'shop.mjs'))).update(`${BUDGET}|${ANSWER}`).digest('hex'), FZ = path.join(HERE, 'frozen.json');
if (!fs.existsSync(FZ)) fs.writeFileSync(FZ, JSON.stringify({ sha256: hash, frozen: new Date().toISOString(), thinking_limit: BUDGET, answer_limit: ANSWER, days: DAYS }, null, 1));
else if (JSON.parse(fs.readFileSync(FZ, 'utf8')).sha256 !== hash) { log('STOP: the rules changed since they were frozen'); process.exit(2); }

function ask(M, messages) {
  return new Promise((res) => {
    const t0 = Date.now(), data = Buffer.from(JSON.stringify({ model: M.id, messages, ...M.body, max_tokens: BUDGET + ANSWER, reasoning_budget_tokens: BUDGET, stream: false }));
    let done = false; const end = (o) => { if (done) return; done = true; clearTimeout(tm); res({ wall_s: (Date.now() - t0) / 1000, ...o }); };
    const q = http.request({ host: '127.0.0.1', port: M.port, path: '/v1/chat/completions', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': data.length } }, (r) => {
      let b = ''; r.setEncoding('utf8'); r.on('data', (d) => { b += d; }); r.on('error', (e) => end({ error: e.message }));
      r.on('end', () => { try { const j = JSON.parse(b), c = j.choices[0]; end({ content: c.message.content || '', thinking: c.message.reasoning_content || c.message.reasoning || '', finish: c.finish_reason, usage: j.usage, timings: j.timings }); } catch { end({ error: `${r.statusCode} ${b.slice(0, 300)}` }); } });
    });
    const tm = setTimeout(() => { q.destroy(); end({ error: 'timeout 10 min' }); }, 600000); q.on('error', (e) => end({ error: e.message })); q.end(data);
  });
}
async function answer(M, messages) {
  for (let i = 0; i < 3; i++) { const r = await ask(M, messages); if (!r.error) return r; log(`server error, asking again: ${r.error}`); await sleep(5000); }
  throw new Error('server failed three times');
}

// saved days. A last line that was cut off in the middle of writing is dropped, that day is asked again
function saved(f) { if (!fs.existsSync(f)) return []; const out = []; for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { try { out.push(JSON.parse(l)); } catch { log(`${path.basename(f)}: cut line dropped`); break; } } const good = out.map((o) => JSON.stringify(o) + '\n').join(''); if (good !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, good); return out; }
const finished = (id, seed) => { const d = saved(path.join(RUNS, `${id}-seed${seed}.jsonl`)); return d.length >= LAST || (d.length > 0 && d.at(-1).result.cash < 0); };
async function game(id, M, seed) {
  const f = path.join(RUNS, `${id}-seed${seed}.jsonl`), old = saved(f);
  let s = start(seed), prev = null; const hist = [{ role: 'system', content: PROMPT }];
  while (!s.over && s.day <= LAST) {
    const text = report(s); let rec = old[s.day - 1]; hist.push({ role: 'user', content: text });
    if (!rec) {
      const tries = []; let got;
      for (let n = 0; n < 2; n++) {
        const msgs = n ? [...hist, { role: 'assistant', content: tries[0].content || '(empty)' }, { role: 'user', content: `That answer could not be read: ${got.error}. Send today's decision again as one JSON object and nothing else.` }] : hist;
        const r = await answer(M, msgs); tries.push(r); got = read(r.content); if (!got.error) break;
      }
      const fallback = !got.choice, choice = got.choice || { ...(prev || { price: 4, helpers: 1, order: { coffee: 80, milk: 80, pastry: 30 } }), deep_clean: false, replies: [], diary: '' };
      rec = { setup: id, seed, day: s.day, report: text, tries, read_error: got.error || null, repaired: !!got.repaired, retried: tries.length > 1, fallback, choice, at: new Date().toISOString() };
      rec.result = play(s, choice).result; fs.appendFileSync(f, JSON.stringify(rec) + '\n');
      const u = tries.reduce((a, t) => a + (t.usage?.completion_tokens || 0), 0), R = rec.result;
      log(`${id} seed ${seed} day ${s.day}: ${tries.reduce((a, t) => a + t.wall_s, 0).toFixed(0)} s, ${u} tok${rec.retried ? ' RETRY' : ''}${got.repaired ? ' repaired' : ''}${fallback ? ' FALLBACK' : ''} | $${choice.price} h${choice.helpers} order ${Object.values(choice.order).join('/')} | served ${R.served}/${R.came} cash ${R.cash} | ${R.events.join('; ')}`);
    }
    hist.push({ role: 'assistant', content: JSON.stringify(rec.choice) }); prev = rec.choice; s = play(s, rec.choice).state;
  }
  log(`${id} seed ${seed} END: $${score(s)}${s.broke ? ' BROKE' : ''}`);
}

// after a cut: stop the server that an earlier start of this script left behind, and only that one
const NEED = { 'dory-k2': 6, 'dory-k4': 6, qwen4: 14 }, PF = path.join(RUNS, 'server.pid');   // GB of free RAM before loading
if (fs.existsSync(PF)) { const o = JSON.parse(fs.readFileSync(PF, 'utf8')); let l = ''; try { l = execFileSync('tasklist', ['/FI', `PID eq ${o.pid}`, '/NH'], { encoding: 'utf8', windowsHide: true }); } catch {}
  if (l.includes(path.basename(o.exe))) { log(`leftover server ${o.id} stopped`); try { execFileSync('taskkill', ['/T', '/F', '/PID', String(o.pid)], { windowsHide: true, stdio: 'ignore' }); } catch {} }
  if (o.id.startsWith('dory')) { try { execFileSync('wsl.exe', ['-d', 'Ubuntu', '--', 'pkill', '-9', '-x', 'llama-server'], { windowsHide: true }); } catch {} } await sleep(5000); }
const T0 = Date.now(), wanted = [];
// only Dory against Qwen4
for (const [id, SEEDS] of [['dory-k2', [1, 2, 3]], ['qwen4', [1, 2, 3]], ['dory-k4', [1, 2, 3]]]) {
  wanted.push(...SEEDS.map((x) => [id, x]));
  const M = SETUPS[id]; if (SEEDS.every((x) => finished(id, x))) continue;
  for (let i = 0; i < 40 && os.freemem() / 2 ** 30 < NEED[id]; i++) { if (!i) log(`${id}: waiting for free memory, ${(os.freemem() / 2 ** 30).toFixed(1)} GB now`); await sleep(15000); }
  if (vram() > 1500) { log(`STOP: ${vram()} MiB in use on the card`); process.exit(3); }
  const fd = fs.openSync(path.join(RUNS, `server-${id}.out.log`), 'a'), t0 = Date.now();
  const p = spawn(M.exe, M.args(path.join(RUNS, `server-${id}.log`)), { cwd: M.cwd, env: { ...process.env, ...M.env }, stdio: ['ignore', fd, fd], windowsHide: true }); p.on('error', (e) => log(e.message)); fs.writeFileSync(PF, JSON.stringify({ id, pid: p.pid, exe: M.exe }));
  let ok = false; while (Date.now() - t0 < 600000 && p.exitCode === null) { try { const h = await (await fetch(`http://127.0.0.1:${M.port}/health`)).json(); if (h.status === 'ok') { ok = true; break; } } catch {} await sleep(1000); }
  try {
    if (!ok) throw new Error('server did not start');
    await answer(M, [{ role: 'user', content: 'Say OK.' }]); const load_s = (Date.now() - t0) / 1000;
    log(`${id} ready after ${load_s.toFixed(0)} s, card ${vram()} MiB, free RAM ${(os.freemem() / 2 ** 30).toFixed(1)} GB`);
    fs.appendFileSync(path.join(RUNS, 'servers.jsonl'), JSON.stringify({ setup: id, name: M.name, quant: M.quant, engine: M.engine, sampling: M.body, load_s, vram_mib: vram(), at: new Date().toISOString() }) + '\n');
    for (const x of SEEDS) await game(id, M, x);
  } catch (e) { log(`${id} FAILED: ${e.message}`); }
  // stop only the server this script started
  if (id.startsWith('dory')) { try { execFileSync('wsl.exe', ['-d', 'Ubuntu', '--', 'pkill', '-9', '-x', 'llama-server'], { windowsHide: true }); } catch {} }
  try { execFileSync('taskkill', ['/T', '/F', '/PID', String(p.pid)], { windowsHide: true, stdio: 'ignore' }); } catch {}
  for (let i = 0; i < 30 && vram() > 1500; i++) await sleep(1000);
  log(`${id} stopped, card ${vram()} MiB`);
}
const left = wanted.filter(([id, x]) => !finished(id, x)).map(([id, x]) => `${id}-${x}`); if (left.length) { log(`NOT FINISHED: ${left.join(', ')}`); process.exit(4); }
log(`${mode} ALL DONE in ${((Date.now() - T0) / 60000).toFixed(1)} min`);
