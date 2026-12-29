#!/usr/bin/env node
// The program that ran these tests, cleaned for publishing: our folder paths are placeholders in <...>.
// node run.mjs <setup> <what>   setup: dory-k1|dory-k2|dory-k4|qwen4   what: quick|contract|hotel|rules|jobs
// The server must be up already. Every reply is streamed and saved with its real timing (stream/*.jsonl). Finished keys are skipped.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { JOBS } from './jobs.mjs';
const [setup, what = 'quick', tag = 'main'] = process.argv.slice(2), OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const QUICK_OUT = path.join(OUT, 'first-check');
const BUDGET = 8192;   // the same thinking limit for every model and every job
const SAMPLE = { temperature: 1.0, top_p: 0.95 };   // both makers' own values; top_k stays each maker's default (Dory 0 = off, Qwen4 from its model file)
const api = setup.startsWith('dory') ? 'http://127.0.0.1:8124' : 'http://127.0.0.1:8080', model = setup.startsWith('dory') ? 'dory' : 'Qwen4-35B-A3B';
const quick = what === 'quick' || what === 'quickq', RES = quick && setup.startsWith('dory') ? path.join(QUICK_OUT, 'results.jsonl') : path.join(OUT, 'results.jsonl'), RAW = quick && setup.startsWith('dory') ? path.join(QUICK_OUT, 'raw') : path.join(OUT, 'raw', setup);
fs.mkdirSync(RAW, { recursive: true });
const done = new Set(fs.existsSync(RES) ? fs.readFileSync(RES, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).key) : []);
const save = (r) => { fs.appendFileSync(RES, JSON.stringify({ ...r, setup, saved: new Date().toISOString() }) + '\n'); done.add(r.key); };
const log = (...a) => { const l = `[${new Date().toLocaleTimeString('en-GB')}] ${setup} ${a.join(' ')}`; console.log(l); fs.appendFileSync(path.join(OUT, 'bench.log'), l + '\n'); };
const card = () => { const [m, p, t] = execFileSync('nvidia-smi', ['--query-gpu=memory.used,power.draw,temperature.gpu', '--format=csv,noheader,nounits'], { encoding: 'utf8' }).split(',').map(Number); return { vram_mib: m, power_w: p, temp_c: t }; };
let peak = 0, minRam = 1e9; const mon = setInterval(() => { try { peak = Math.max(peak, card().vram_mib); minRam = Math.min(minRam, os.freemem() / 1048576); } catch {} }, 2000);

function ask(body, file, minutes) {   // one streamed request; times are measured here, engine numbers are kept beside them
  return new Promise((resolve) => {
    const t0 = Date.now(), ev = []; let content = '', reasoning = '', finish = null, usage = null, timings = null, first = null, firstAnswer = null, error = null, buf = ""; const calls = []; peak = 0; minRam = os.freemem() / 1048576;
    const end = () => { clearTimeout(timer); if (file) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, ev.map(e => JSON.stringify(e)).join('\n')); }
      try { peak = Math.max(peak, card().vram_mib); } catch {}
      resolve({ ok: !error, error, content, reasoning, tool_calls: calls.filter(Boolean), finish, prompt_tokens: usage?.prompt_tokens ?? timings?.prompt_n, completion_tokens: usage?.completion_tokens ?? timings?.predicted_n, prefill_tps: timings?.prompt_per_second, decode_tps: timings?.predicted_per_second, prompt_n: timings?.prompt_n, cached_tokens: timings?.cache_n ?? usage?.prompt_tokens_details?.cached_tokens ?? null,
        draft_n: timings?.draft_n, draft_accepted: timings?.draft_n_accepted, first_token_s: first, first_answer_s: firstAnswer, wall_s: (Date.now() - t0) / 1000, vram_peak_mib: peak, ram_free_min_mib: Math.round(minRam) }); };
    const data = Buffer.from(JSON.stringify({ model, ...SAMPLE, ...body, stream: true, stream_options: { include_usage: true }, timings_per_token: false }));
    const req = http.request(api + '/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': data.length } }, (res) => {
      if (res.statusCode !== 200) { let b = ''; res.on('data', d => b += d); res.on('end', () => { error = `${res.statusCode} ${b.slice(0, 400)}`; end(); }); return; }
      res.setEncoding('utf8');
      res.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line.startsWith('data:')) continue; const p = line.slice(5).trim(); if (p === '[DONE]') continue;
        let j; try { j = JSON.parse(p); } catch { continue; } if (j.error) { error = JSON.stringify(j.error).slice(0, 400); continue; } if (j.usage) usage = j.usage; if (j.timings) timings = j.timings;
        const c = j.choices?.[0]; if (!c) continue; if (c.finish_reason) finish = c.finish_reason; const D = c.delta || {}, t = (Date.now() - t0) / 1000;
        const r = D.reasoning_content || D.reasoning || ''; if (r || D.content || D.tool_calls) first ??= t; if (r) { reasoning += r; ev.push([t, 'think', r]); } if (D.content) { firstAnswer ??= t; content += D.content; ev.push([t, 'answer', D.content]); }
        for (const x of D.tool_calls || []) { const k = x.index ?? 0; calls[k] ??= { id: x.id || `call_${Date.now()}_${k}`, type: 'function', function: { name: '', arguments: '' } }; if (x.id) calls[k].id = x.id; if (x.function?.name) calls[k].function.name += x.function.name; if (x.function?.arguments) calls[k].function.arguments += x.function.arguments; ev.push([t, 'tool', x.function]); } } });
      res.on('end', end); res.on('error', (e) => { error = e.message; end(); }); });
    const timer = setTimeout(() => { error = `timeout after ${minutes} min`; req.destroy(); }, minutes * 60000);
    req.on('error', (e) => { error ??= e.message; end(); }); req.end(data); });
}
const html = (t) => { const m = /```html\s*([\s\S]*?)```/i.exec(t) || /(<!doctype html[\s\S]*<\/html>)/i.exec(t) || /```\s*(<!doctype[\s\S]*?)```/i.exec(t); return m ? m[1].trim() : /<html/i.test(t) ? t.replace(/^[\s\S]*?(?=<!doctype|<html)/i, '') : null; };

const LOW_RAM = 700;   // MiB free on Windows at any moment of the try
const invalid = (r) => r.error ? 'error: ' + r.error : r.ram_free_min_mib < LOW_RAM ? `low memory (${r.ram_free_min_mib} MiB free)` : null;
const calm = async () => { for (let i = 0; i < 20 && os.freemem() / 1048576 < 1500; i++) { if (!i) log('waiting for free memory'); await new Promise(k => setTimeout(k, 15000)); } };
const skip = (key, r, extra) => { const why = invalid(r); if (!why) return false; log(`${key} INVALID, will repeat: ${why}`); save({ key: `${key}|invalid|${Date.now()}`, invalid: why, ...extra, ...r }); return true; };
async function asked(key, extra, body, file, minutes) { for (let n = 0; n < 4; n++) { await calm(); const r = await ask(body, file, minutes); if (!skip(key, r, extra)) return r; await new Promise(k => setTimeout(k, 20000)); } return null; }
async function runQuick() {
  const Q = [['capital', 'What is the capital of Australia? One sentence.', /canberra/i], ['bottles', 'A crate holds 24 bottles. A shop has 7 full crates and one crate that is one third full. How many bottles is that? Think it through, then give the number.', /\b176\b/], ['tea', 'Explain in three short sentences why tea cools faster in a wide cup than in a tall one.', /surface|area/i]];
  const filler = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'jobs.mjs'), 'utf8').slice(0, 24000);
  for (let rep = 1; rep <= 3; rep++) {
    for (const [id, q, re] of Q) { const key = `quick|${setup}|${id}|${rep}`; if (done.has(key)) continue; const r = await asked(key, { test: 'quick' }, { messages: [{ role: 'user', content: q }], max_tokens: BUDGET + 2000, reasoning_budget_tokens: BUDGET }, path.join(RAW, `${setup}-${id}-${rep}.stream.jsonl`), 15); if (!r) continue;
      save({ key, test: 'quick', case: id, rep, pass: r.ok && re.test(r.content), ...r }); log(`${id} #${rep}: ${re.test(r.content) ? 'right' : 'WRONG'} · ${r.completion_tokens} tokens · ${r.wall_s.toFixed(1)} s · decode ${r.decode_tps?.toFixed(1)} · ${r.vram_peak_mib} MiB ${r.error || ''}`); }
    const key = `quick|${setup}|speed|${rep}`; if (done.has(key)) continue;   // long prompt, 512 written tokens. A new first line each time, so nothing is reused
    const r = await asked(key, { test: 'speed' }, { messages: [{ role: 'user', content: `Session ${Date.now()}.\n${filler}\n\nExplain in about 400 words what this code does.` }], max_tokens: 512, reasoning_budget_tokens: BUDGET }, path.join(RAW, `${setup}-speed-${rep}.stream.jsonl`), 10); if (!r) continue;
    save({ key, test: 'speed', case: 'speed', rep, ...r }); log(`speed #${rep}: prefill ${r.prefill_tps?.toFixed(0)} tok/s on ${r.prompt_n} tokens · decode ${r.decode_tps?.toFixed(1)} tok/s · ${r.vram_peak_mib} MiB ${r.error || ''}`);
  }
}
// performance on a long prompt: real Python code (ComfyUI), a new first line each time so no cache is reused, 512 written tokens, 3 runs
const HAY = '<folder of ComfyUI>/comfy'; let hay = null;
function code(chars, rep) { if (!hay) { const f = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.py')) f.push(p); } }; walk(HAY); hay = f.sort().map(x => `\n# ===== ${path.relative(HAY, x).replace(/\\/g, '/')} =====\n` + fs.readFileSync(x, 'utf8')).join(''); } const at = ((rep + 3) % 4) * 340000; return hay.slice(at, at + chars); }   // a different part of the code base each run: Basalt keeps recently used experts on the card, so the same text twice reads much faster
async function runPerf(size) {   // size: 24k or 110k. tag = the server's context and cache mode
  const chars = { '24k': 72000, '110k': 330000 }[size];
  await ask({ messages: [{ role: 'user', content: 'Warm up. Say OK.' }], max_tokens: 64, reasoning_budget_tokens: 32 }, null, 10);
  for (let rep = 0; rep <= 3; rep++) { const key = `${rep ? 'perf3' : `warmup|${Date.now()}`}|${setup}|${tag}|${size}|${rep}`; if (done.has(key)) continue;
    const r = await asked(key, { test: 'perf', text: 'different each run', variant: tag, size }, { messages: [{ role: 'user', content: `Session ${Date.now()}-${rep}.\n${code(chars, rep)}\n\nExplain in about 400 words what this code does.` }], max_tokens: 512, reasoning_budget_tokens: BUDGET }, path.join(RAW, `perf-${tag}-${size}-${rep}.stream.jsonl`), 20); if (!r) continue;
    if (rep && r.cached_tokens > 32) { log(`perf #${rep} INVALID: ${r.cached_tokens} cached tokens`); save({ key: `${key}|invalid|${Date.now()}`, invalid: 'cached tokens', test: 'perf', variant: tag, size, ...r }); continue; }
    save({ key, test: rep ? 'perf' : 'warmup', text: 'different each run', variant: tag, size, rep, ...r }); log(`perf ${tag} ${size} ${rep ? '#' + rep : 'warm-up'}: ${r.prompt_tokens} tokens in, ${r.cached_tokens} cached · prefill ${r.prefill_tps?.toFixed(0)} · first token ${r.first_token_s?.toFixed(2)} s · decode ${r.decode_tps?.toFixed(1)} · ${r.vram_peak_mib} MiB`); }
}
async function runJob(name) {
  const J = JOBS[name], again = {}; for (let i = 0; i < J.tries; i++) {
    const key = `job|${setup}|${name}|${i + 1}|${tag}`; if (done.has(key)) continue; const job = J.make(i), base = path.join(RAW, `${name}-${i + 1}-${tag}`), limits = { reasoning_budget_tokens: BUDGET, max_tokens: BUDGET + job.max };
    log(`${name} #${i + 1} started`);
    if (!J.tools) { const r = await asked(key, { test: name, try: i + 1, tag }, { messages: job.messages, ...limits }, base + '.stream.jsonl', 40); if (!r) continue;
      const g = job.grade(r.content); let file = null; if (J.html) { const h = html(r.content); if (h) { file = base + '.html'; fs.writeFileSync(file, h); } g.html = !!h; }
      fs.writeFileSync(base + '.md', `# ${setup} · ${name} · try ${i + 1}\n\n## Prompt\n\n${job.messages[0].content}\n\n## Thinking\n\n${r.reasoning}\n\n## Answer\n\n${r.content}\n\n## Grade\n\n${JSON.stringify(g, null, 1)}\n`);
      save({ key, test: name, try: i + 1, tag, ...g, file, budget: BUDGET, ...r }); log(`${name} #${i + 1}: ${g.pass === null ? 'saved' : g.pass ? 'PASS' : 'FAIL'} ${g.right ?? ''}/${g.of ?? ''} · ${r.completion_tokens} tokens (${r.finish}) · ${(r.wall_s / 60).toFixed(1)} min`); continue; }
    const messages = [...job.messages], t0 = Date.now(), trace = []; let tokens = 0, end = 'step limit', calls = 0, bad = 0, vram = 0, spoiled = null; await calm();
    for (let step = 1; step <= 40; step++) { if (Date.now() - t0 > 40 * 60000) { end = 'time limit'; break; }
      const r = await ask({ messages, tools: job.tools, ...limits }, `${base}/step${String(step).padStart(2, '0')}.stream.jsonl`, 20); tokens += r.completion_tokens || 0; vram = Math.max(vram, r.vram_peak_mib);
      spoiled = invalid(r); if (spoiled) { end = spoiled; break; } const m = { role: 'assistant', content: r.content || '', ...(r.reasoning ? { reasoning_content: r.reasoning } : {}), ...(r.tool_calls.length ? { tool_calls: r.tool_calls } : {}) }; messages.push(m);
      const T = { step, thinking: r.reasoning, says: r.content, finish: r.finish, wall_s: r.wall_s, calls: [] }; trace.push(T); if (!r.tool_calls.length) { end = r.finish === 'length' ? 'ran out of tokens' : 'model said done'; break; }
      for (const c of r.tool_calls) { calls++; let out; try { const f = job.fns[c.function.name]; if (!f) throw new Error('unknown tool'); out = f(JSON.parse(c.function.arguments || '{}')); } catch (e) { bad++; out = { error: e.message }; } T.calls.push({ name: c.function.name, args: c.function.arguments, result: out }); messages.push({ role: 'tool', tool_call_id: c.id, content: JSON.stringify(out) }); } }
    const g = job.grade(), wall_s = (Date.now() - t0) / 1000; fs.mkdirSync(base, { recursive: true }); fs.writeFileSync(path.join(base, 'trace.json'), JSON.stringify({ task: job.messages, trace, end, grade: g }, null, 1));
    if (spoiled) { log(`${name} #${i + 1} INVALID, will repeat: ${end}`); save({ key: `${key}|invalid|${Date.now()}`, invalid: end, test: name, try: i + 1, tag }); again[i] = (again[i] || 0) + 1; if (again[i] < 4) i--; continue; }
    save({ key, test: name, try: i + 1, tag, ...g, end, steps: trace.length, calls, bad_calls: bad, completion_tokens: tokens, wall_s, budget: BUDGET, vram_peak_mib: vram }); log(`${name} #${i + 1}: ${g.pass ? 'PASS' : 'FAIL'} ${g.right}/${g.of} · ${end} · ${calls} tool calls · ${(wall_s / 60).toFixed(1)} min`);
  }
}
if (quick) await runQuick(); else if (what.startsWith('perf')) await runPerf(what.slice(4)); else for (const n of what === 'jobs' ? ['contract', 'hotel', 'rules'] : what.split(',')) if (JOBS[n]) await runJob(n); else log(`${n}: no such job, skipped`);
clearInterval(mon); log(`${what} done`);
