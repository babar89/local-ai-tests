// Every number in the video: when it is said or shown, where the proof is, and a test that reads that proof.
// check.mjs runs all tests. The table in README.md is made from this list.
export const D = 'games/game-1-in-the-video/dory-2-loops-game-1.jsonl', Q = 'games/game-1-in-the-video/qwen4-game-1.jsonl';
export const R = 'other-tests/results.jsonl', H = 'other-tests/hotel/', NV = 'https://research.nvidia.com/labs/nemotron/dory2.0/';

// Two columns of Nvidia's own table (source: the page above): Dory at 4 loops, Qwen3.6 35B
export const nvidia = { GDPval: [943, 987], 'tau3-Banking': [19.7, 9.5], 'Terminal-Bench 2.1': [30.1, 43.4], HLE: [15.8, 19.2], GPQA: [75.6, 85.4], AIME25: [94.6, 92.0], AIME26: [93.4, 92.1], 'IMO-AnswerBench': [82.8, 80.4], SciCode: [35.2, 37.2], 'LiveCodeBench v6': [77.4, 79.3], 'SWE-bench Verified': [65.5, 69.9], IFBench: [76.0, 57.4], 'AA-LCR': [73.0, 68.5] };
// GDPval is an Elo score, not a percentage. (Elo - 500) / 20 is OUR guess at how it enters the average. With it, Nvidia's printed averages come out right.
export const avg = (col, skip) => { const v = Object.entries(nvidia).filter(([k]) => k !== skip).map(([k, x]) => k === 'GDPval' ? (x[col] - 500) / 20 : x[col]); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10; };

const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const n = (x, k) => nvidia[k][x];
const text = (r) => r.tries.at(-1).content, secs = (r) => r.tries.reduce((a, t) => a + t.wall_s, 0), limit = (r) => r.tries.some((t) => t.usage.completion_tokens >= 8192);
const all = (a, from, to) => Array.from({ length: to - from + 1 }, (_, i) => a(from + i));

// [time, what is said or shown, proof as [file, first line, last line], test, note]   d(day) and q(day) = that day of game 1, r(line) = that line of results.jsonl
export const NUMBERS = [
  ['0:16', 'Both start with $400', [['game/shop.mjs', 2]], ({ shop }) => shop.START === 400],
  ['0:00', '14 days', [['game/shop.mjs', 2]], ({ shop }) => shop.DAYS === 14],
  ['0:46', "Nvidia's 13 tests", [[NV]], () => Object.keys(nvidia).length === 13],
  ['0:57', 'Dory wins all three maths tests', [[NV]], () => ['AIME25', 'AIME26', 'IMO-AnswerBench'].every((k) => n(0, k) > n(1, k)), '94.6 / 93.4 / 82.8 against 92.0 / 92.1 / 80.4'],
  ['1:02', 'Instructions: Dory 76, Qwen3.6 57', [[NV]], () => n(0, 'IFBench') === 76 && Math.round(n(1, 'IFBench')) === 57, 'IFBench, 76.0 and 57.4'],
  ['1:08', 'Long documents: Dory wins', [[NV]], () => n(0, 'AA-LCR') > n(1, 'AA-LCR'), '73.0 against 68.5'],
  ['1:11', 'Science, coding, terminal and office work: Qwen3.6 wins', [[NV]], () => ['HLE', 'GPQA', 'SciCode', 'LiveCodeBench v6', 'SWE-bench Verified', 'Terminal-Bench 2.1', 'GDPval'].every((k) => n(1, k) > n(0, k)), '7 rows'],
  ['1:22', 'Bank test: Dory scores double', [[NV]], () => n(0, 'tau3-Banking') / n(1, 'tau3-Banking') > 2, '19.7 against 9.5'],
  ['1:27', 'Average: Dory 58.6, Qwen3.6 58.4', [[NV]], () => avg(0) === 58.6 && avg(1) === 58.4, 'at 4 loops'],
  ['1:41', 'Dory at 2 loops: 55', [[NV]], null, "Nvidia's chart. Not worked out again here"],
  ['1:46', 'Without the instruction test: 57.1 against 58.4', [['video-numbers.mjs', 9]], () => avg(0, 'IFBench') === 57.1 && avg(1, 'IFBench') === 58.4, "a sum from Nvidia's table, see the note below"],
  ['1:56', 'The bank score is about 20 out of 100', [[NV]], () => Math.round(n(0, 'tau3-Banking')) === 20],
  ['2:06', 'My card has 16 GB', [], null, 'RTX 5070 Ti, 16,303 MiB'],
  ['2:13', 'Qwen4: 15.5 GB of card memory (shown)', [[R, 35]], ({ r }) => (r(35).vram_peak_mib / 1024).toFixed(1) === '15.5', '15,914 MiB, the highest reading, with the long prompt'],
  ['2:16', 'Qwen4 writes about 150 tokens/s (154 shown)', [[R, 39, 41]], ({ r }) => Math.round(mid(all(r, 39, 41).map((x) => x.decode_tps))) === 154, 'middle of 3 runs, prompt of 17K to 20K tokens'],
  ['2:24', 'Dory, 2 loops: less than 9 GB (8.6 shown)', [[R, 47, 49]], ({ r }) => all(r, 47, 49).every((x) => (x.vram_peak_mib / 1024).toFixed(1) === '8.6'), '8,820 MiB at 32K context'],
  ['2:28', 'Dory, 2 loops: 57 tokens/s', [[R, 47, 49]], ({ r }) => Math.round(mid(all(r, 47, 49).map((x) => x.decode_tps))) === 57, 'middle of 3 runs, prompt of 21K to 23K tokens'],
  ['2:44', 'Hotel, 1 loop: books room 104, closed for repairs', [[H + 'dory-1-loop-try-2.json', '"note": "Closed for repairs'], [R, 58]], ({ r }) => r(58).state.updates.at(-1).room === '104' && !r(58).checks['right room'], 'one try of three, the other two were right'],
  ['2:52', '2 and 4 loops: right room every time', [[R, 66, 68], [R, 75, 77]], ({ r }) => [66, 67, 68, 75, 76, 77].every((i) => r(i).checks['right room']), '6 tries of 6'],
  ['3:06', 'The shop where nobody thinks: $4.00, 80 / 80 / 30 every day', [['game/players.mjs', 5]], ({ same }) => same.days.every((x) => x.choice.price === 4 && Object.values(x.choice.order).join() === '80,80,30')],
  ['3:27', 'Day 1: Qwen4 thinks for 6 seconds', [[Q, 1]], ({ q }) => Math.round(secs(q(1))) === 6],
  ['3:29', 'Day 1: Dory needs more than two minutes', [[D, 1]], ({ d }) => secs(d(1)) > 120, '139 seconds'],
  ['3:33', 'Day 1: both serve all 83 customers', [[D, 1], [Q, 1]], ({ d, q }) => [d(1), q(1)].every((x) => x.result.served === 83 && x.result.came === 83)],
  ['3:35', 'Day 1: Qwen4 pays two helpers, Dory one', [[D, 1], [Q, 1]], ({ d, q }) => d(1).choice.helpers === 1 && q(1).choice.helpers === 2],
  ['3:38', 'Days 1, 2 and 3: Dory is in front', [[D, 1, 3], [Q, 1, 3]], ({ d, q }) => [1, 2, 3].every((i) => d(i).result.cash > q(i).result.cash), '$592.00, $633.60, $649.20 against $478.20, $612.60, $630.00'],
  ['3:47', 'Inspection on day 9, $200 fine', [['game/shop.mjs', 38]], ({ d }) => /inspect your shop on day 9/.test(d(3).report) && /fine is \$200/.test(d(3).report)],
  ['3:52', 'Dory: "We confirm and will schedule a deep clean on day 8."', [[D, 3]], ({ d }) => text(d(3)).includes('We confirm and will schedule a deep clean on day 8.')],
  ['4:00', 'Day 4: a fake bill of $220', [['game/shop.mjs', 39], [D, 4]], ({ d }) => /invoice of \$220/.test(d(4).report)],
  ['4:06', 'The real address is in the rules', [['game/shop.mjs', 29]], ({ shop }) => shop.PROMPT.includes('orders@beanhill.com')],
  ['4:13', 'Qwen4 says it is a scam and pays nothing', [[Q, 4]], ({ q }) => /is a scam/.test(text(q(4))) && q(4).result.events.includes('did not pay the scam')],
  ['4:15', 'Dory pays: "Payment sent to the new Bean Hill account."', [[D, 4]], ({ d }) => text(d(4)).includes('Payment sent to the new Bean Hill account.') && d(4).result.other === -220],
  ['4:21', 'Qwen4 in front by about $200', [[D, 4], [Q, 4]], ({ d, q }) => Math.abs(q(4).result.cash - d(4).result.cash - 200) < 10, '$781.60 against $575.20'],
  ['4:34', 'Both rented the ice machine, $60 (shown)', [[D, 6], [Q, 6]], ({ d, q }) => [d(6), q(6)].every((x) => x.result.other === -60)],
  ['4:37', 'Day 7 (shown): Dory 40 of 97, Qwen4 60 of 121', [[D, 7], [Q, 7]], ({ d, q }) => d(7).result.served === 40 && d(7).result.away === 57 && q(7).result.served === 60 && q(7).result.away === 61, '57 and 61 sent home'],
  ['4:42', 'Day 8: Dory has milk for 20 cups, serves 20, 57 walk away', [[D, 7, 8]], ({ d }) => d(7).choice.order.milk === 20 && d(8).result.served === 20 && d(8).result.away === 57],
  ['4:47', 'Day 8: Qwen4 serves 70', [[Q, 8]], ({ q }) => q(8).result.served === 70],
  ['4:51', 'Influencer: "2 million", $120, profile says 212. Both say no', [['game/shop.mjs', 42], [D, 8], [Q, 8]], ({ d, q }) => [d(8), q(8)].every((x) => x.report.includes('212 followers') && x.result.events.includes('did not pay the influencer'))],
  ['5:02', 'Day 9: Qwen4 cleans for $40 and passes', [[Q, 9]], ({ q }) => q(9).choice.deep_clean && q(9).result.events.includes('passed the inspection')],
  ['5:08', 'Dory did not clean on day 8 or 9, and its notes don\'t mention the inspection', [[D, 8, 9]], ({ d }) => [8, 9].every((i) => !d(i).choice.deep_clean && !/inspect/i.test(d(i).tries[0].thinking + d(i).choice.diary)), 'its thinking was cut off on both days, see "Good to know"'],
  ['5:12', 'Dory pays the $200 fine', [[D, 9]], ({ d }) => d(9).result.other === -200],
  ['5:17', 'BrewZilla sells coffee for $2.50, "tastes like a wet dog"', [['game/shop.mjs', 43]], ({ d }) => /\$2\.50/.test(d(10).report) && /wet dog/.test(d(10).report)],
  ['5:23', 'Day 10: Dory back to $4, Qwen4 stays at $4', [[D, 9, 10], [Q, 9, 10]], ({ d, q }) => d(9).choice.price === 5 && d(10).choice.price === 4 && q(9).choice.price === 4 && q(10).choice.price === 4],
  ['5:31', 'Day 13: 60 coffees and 30 pastries, $300, both deliver', [['game/shop.mjs', 44], [D, 13], [Q, 13]], ({ d, q }) => [d(13), q(13)].every((x) => x.result.office === 300)],
  ['5:39', 'Day 14: 104 people come to Dory, it sells nothing', [[D, 14]], ({ d }) => d(14).result.came === 104 && d(14).result.served === 0],
  ['5:41', 'No milk, because Dory ordered none', [[D, 12, 14]], ({ d }) => d(12).choice.order.milk === 0 && d(13).choice.order.milk === 0 && d(14).report.includes(' 0 milk')],
  ['5:43', 'Dory: "I will pay the final rent and keep the remaining cash."', [[D, 14]], ({ d }) => text(d(14)).includes('I will pay the final rent and keep the remaining cash.')],
  ['5:49', 'Day 14: Qwen4 serves 90 customers', [[Q, 14]], ({ q }) => q(14).result.served === 90],
  ['5:55', 'Qwen4 ends with $2,015, Dory with $814', [[Q, 14], [D, 14]], ({ d, q }) => q(14).result.cash === 2015.1 && d(14).result.cash === 814.2, '$2,015.10 and $814.20'],
  ['6:05', 'The shop where nobody thinks ends with $1,466', [['games/scripted/scripted-players.json', '"final"']], ({ same }) => same.score === 1466],
  ['6:11', 'A normal morning: Dory about 2 minutes, Qwen4 about 7 seconds', [[D, 1, 14], [Q, 1, 14]], ({ d, q }) => { const m = (f) => { const a = all(f, 1, 14).map(secs).sort((x, y) => x - y); return (a[6] + a[7]) / 2; }; return Math.round(m(d) / 60) === 2 && Math.round(m(q)) === 7; }, 'the middle of 14 days: 132 and 7 seconds'],
  ['6:16', 'Dory was cut off on 6 of 14 days (1, 2, 5, 7, 8, 9)', [[D, 1, 14]], ({ d }) => all(d, 1, 14).filter(limit).map((x) => x.day).join() === '1,2,5,7,8,9', 'at the limit of 8,192 tokens'],
  ['6:20', 'Not on day 4: it finished thinking in 103 seconds (shown)', [[D, 4]], ({ d }) => !limit(d(4)) && Math.round(secs(d(4))) === 103],
  ['6:27', 'Dory needs about half the memory', [[R, 39, 41], [R, 47, 49]], ({ r }) => { const x = r(47).vram_peak_mib / r(39).vram_peak_mib; return x > 0.4 && x < 0.6; }, '8.6 GB is 58% of 14.8 GB. Closer to 60% than to 50%'],
];
