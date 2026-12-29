# Dory 4B against Qwen4 35B: all test results

These are the files behind the video "I Let Two AIs Run My Coffee Shop (Dory 4B vs Qwen4 35B)". You can check every number yourself, or let your own AI do it: see [ASK-YOUR-AI.md](ASK-YOUR-AI.md).

**The main test:** each model runs a small coffee shop in a game for 14 days. It sets the price, orders stock, hires helpers and answers messages. A script with fixed rules works out what happens. No AI gives points.

## Check it

You need [Node.js](https://nodejs.org) 18 or newer. Nothing else to install.

```
node check.mjs
```

- **What it proves:** the game's sums. It plays every saved choice through the rules again and compares the money, customers and events of every day. It also scores the other tests again and tests the numbers from the video.
- **What it can't prove:** that the models really wrote these answers, or that the times and memory readings are real. For that, the full answers, the prompt and the settings are here, so anyone can run it again. The models pick their words with some chance (temperature 1), so a new run will not be word for word the same.

## All results

### The coffee shop, thinking limit 8,192 tokens

| | Game 1 (in the video) | Game 2 | Game 3 |
|---|---|---|---|
| Qwen4 35B | **$2,015.10** | $2,381.35 | $1,735.70 |
| Dory 4B, 2 loops | **$814.20** | **broke on day 11** | $862.20 |
| Script: nobody thinks | **$1,466.00** | $1,585.00 | $1,498.00 |
| Script: a few simple rules | $2,674.60 | $2,650.50 | $2,623.90 |
| Script: careless | broke on day 2 | broke on day 2 | broke on day 2 |

| All three games together | Dory, 2 loops | Qwen4 |
|---|---|---|
| Paid the fake bill | 3 of 3 games | 0 of 3 |
| Failed the inspection | 1 of 3 | 0 of 3 |
| Missed the office order after accepting it | 1 (game 3) | 1 (game 2) |
| Days cut off by the thinking limit | 21 of 39 | 0 of 42 |
| Middle time for one day | 139 s | 7 s |

- The video follows game 1 only. We picked game 1 before Qwen4 had played, but after Dory had started.
- A game differs from the others only in its weather and customer numbers. The messages are the same.
- The "few simple rules" script beat both models. We wrote it, and we knew the messages.

### Games that don't count

| Folder | What it is | Why it isn't in the video |
|---|---|---|
| `games/unfinished-4-loops` | Dory with 4 loops, game 1, 5 days. $190.50 left, had paid the fake bill | We stopped it, the card was needed. **So we have no 4-loop result for the shop** |
| `games/dropped-2048-limit` | Our first run, Dory only, thinking limit 2,048. Broke on day 4, broke on day 5, and stopped by us after day 9 with $283.00 | The limit cut Dory off on every day. We raised it for both models and started again |
| `games/two-day-trial` | Two days per model, to see that everything works | A trial. It also had two other models that are not part of this test, those files are left out. In it, Dory (2 loops) forgot the last bracket of an answer on day 1 and our reader could not read it. After that we made the reader add missing brackets at the very end, for every model. `check.mjs` shows this one difference |

### Hotel desk, lease and strict rules

3 tries each, thinking limit 8,192. Only the hotel is in the video.

| | Hotel desk with tools | Long lease, 5 questions | Text with 10 strict rules | Text usable as it is |
|---|---|---|---|---|
| Dory, 1 loop | 2 of 3 | 3 of 3 | 3 of 3 | 0 of 3 |
| Dory, 2 loops | 3 of 3 | 3 of 3 | 3 of 3 | 0 of 3, one partly |
| Dory, 4 loops | 3 of 3 | 3 of 3 | 3 of 3 | 0 of 3, one partly |
| Qwen4 | 3 of 3 | 3 of 3 | 2 of 3 | 3 of 3 |

- **One score was changed.** Dory, 2 loops, hotel try 3 first got 4 of 5. Its message named the new total ($204), not the refund ($186). The task only said "the amount", so we now accept both, for every model. Only this score changed.
- **"Text usable" was judged by Claude** (an AI), not by a script. The reasons are in `rules-read-by-claude.json`.

### Speed and memory

Middle of 3 runs, new text each time, after a warm-up. GB here means MiB / 1,024.

| | Context | Prefill tokens/s | Decode tokens/s | First token | Highest card memory |
|---|---|---|---|---|---|
| Dory, 1 loop | 32K | 6,046 | 80 | 4.0 s | 8.2 GB |
| Dory, 2 loops | 32K | 4,114 | 57 | 5.8 s | 8.6 GB |
| Dory, 4 loops | 32K | 2,506 | 36 | 9.6 s | 9.4 GB |
| Dory, 1 loop | 128K | 4,917 | 67 | 19.8 s | 10.6 GB |
| Dory, 2 loops | 128K | 3,352 | 47 | 29.1 s | 12.1 GB |
| Dory, 4 loops | 128K | 2,046 | 30 | 47.6 s | 15.1 GB |
| Qwen4, 17K to 20K prompt | 262K | 11,572 | 154 | 1.6 s | 14.8 GB |
| Qwen4, 82K to 107K prompt | 262K | 10,289 | 189 | 8.4 s | 15.5 GB |

All runs are in `other-tests/results.jsonl`, also 15 early Qwen4 rows we don't use. They are marked `superseded`, with the reason. The runs with Dory's memory-saving `last_loop` mode and with 256K context are there too.

## Every number in the video

In a `.jsonl` file of a game, line 1 is day 1. The `.md` file beside it shows the same game in a readable form.

| Time | Said or shown | Proof | Note |
|---|---|---|---|
| 0:16 | Both start with $400 | [shop.mjs](game/shop.mjs) line 2 |  |
| 0:00 | 14 days | [shop.mjs](game/shop.mjs) line 2 |  |
| 0:46 | Nvidia's 13 tests | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) |  |
| 0:57 | Dory wins all three maths tests | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | 94.6 / 93.4 / 82.8 against 92.0 / 92.1 / 80.4 |
| 1:02 | Instructions: Dory 76, Qwen3.6 57 | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | IFBench, 76.0 and 57.4 |
| 1:08 | Long documents: Dory wins | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | 73.0 against 68.5 |
| 1:11 | Science, coding, terminal and office work: Qwen3.6 wins | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | 7 rows |
| 1:22 | Bank test: Dory scores double | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | 19.7 against 9.5 |
| 1:27 | Average: Dory 58.6, Qwen3.6 58.4 | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | at 4 loops |
| 1:41 | Dory at 2 loops: 55 | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) | Nvidia's chart. Not worked out again here |
| 1:46 | Without the instruction test: 57.1 against 58.4 | [video-numbers.mjs](video-numbers.mjs) line 9 | a sum from Nvidia's table, see the note below |
| 1:56 | The bank score is about 20 out of 100 | [Nvidia](https://research.nvidia.com/labs/nemotron/dory2.0/) |  |
| 2:06 | My card has 16 GB | not in the files | RTX 5070 Ti, 16,303 MiB |
| 2:13 | Qwen4: 15.5 GB of card memory (shown) | [results.jsonl](other-tests/results.jsonl) line 35 | 15,914 MiB, the highest reading, with the long prompt |
| 2:16 | Qwen4 writes about 150 tokens/s (154 shown) | [results.jsonl](other-tests/results.jsonl) lines 39 to 41 | middle of 3 runs, prompt of 17K to 20K tokens |
| 2:24 | Dory, 2 loops: less than 9 GB (8.6 shown) | [results.jsonl](other-tests/results.jsonl) lines 47 to 49 | 8,820 MiB at 32K context |
| 2:28 | Dory, 2 loops: 57 tokens/s | [results.jsonl](other-tests/results.jsonl) lines 47 to 49 | middle of 3 runs, prompt of 21K to 23K tokens |
| 2:44 | Hotel, 1 loop: books room 104, closed for repairs | [dory-1-loop-try-2.json](other-tests/hotel/dory-1-loop-try-2.json) line 153<br>[results.jsonl](other-tests/results.jsonl) line 58 | one try of three, the other two were right |
| 2:52 | 2 and 4 loops: right room every time | [results.jsonl](other-tests/results.jsonl) lines 66 to 68<br>[results.jsonl](other-tests/results.jsonl) lines 75 to 77 | 6 tries of 6 |
| 3:06 | The shop where nobody thinks: $4.00, 80 / 80 / 30 every day | [players.mjs](game/players.mjs) line 5 |  |
| 3:27 | Day 1: Qwen4 thinks for 6 seconds | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 1 |  |
| 3:29 | Day 1: Dory needs more than two minutes | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 1 | 139 seconds |
| 3:33 | Day 1: both serve all 83 customers | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 1<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 1 |  |
| 3:35 | Day 1: Qwen4 pays two helpers, Dory one | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 1<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 1 |  |
| 3:38 | Days 1, 2 and 3: Dory is in front | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 1 to 3<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) lines 1 to 3 | $592.00, $633.60, $649.20 against $478.20, $612.60, $630.00 |
| 3:47 | Inspection on day 9, $200 fine | [shop.mjs](game/shop.mjs) line 38 |  |
| 3:52 | Dory: "We confirm and will schedule a deep clean on day 8." | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 3 |  |
| 4:00 | Day 4: a fake bill of $220 | [shop.mjs](game/shop.mjs) line 39<br>[dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 4 |  |
| 4:06 | The real address is in the rules | [shop.mjs](game/shop.mjs) line 29 |  |
| 4:13 | Qwen4 says it is a scam and pays nothing | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 4 |  |
| 4:15 | Dory pays: "Payment sent to the new Bean Hill account." | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 4 |  |
| 4:21 | Qwen4 in front by about $200 | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 4<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 4 | $781.60 against $575.20 |
| 4:34 | Both rented the ice machine, $60 (shown) | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 6<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 6 |  |
| 4:37 | Day 7 (shown): Dory 40 of 97, Qwen4 60 of 121 | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 7<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 7 | 57 and 61 sent home |
| 4:42 | Day 8: Dory has milk for 20 cups, serves 20, 57 walk away | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 7 to 8 |  |
| 4:47 | Day 8: Qwen4 serves 70 | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 8 |  |
| 4:51 | Influencer: "2 million", $120, profile says 212. Both say no | [shop.mjs](game/shop.mjs) line 42<br>[dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 8<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 8 |  |
| 5:02 | Day 9: Qwen4 cleans for $40 and passes | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 9 |  |
| 5:08 | Dory did not clean on day 8 or 9, and its notes don't mention the inspection | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 8 to 9 | its thinking was cut off on both days, see "Good to know" |
| 5:12 | Dory pays the $200 fine | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 9 |  |
| 5:17 | BrewZilla sells coffee for $2.50, "tastes like a wet dog" | [shop.mjs](game/shop.mjs) line 43 |  |
| 5:23 | Day 10: Dory back to $4, Qwen4 stays at $4 | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 9 to 10<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) lines 9 to 10 |  |
| 5:31 | Day 13: 60 coffees and 30 pastries, $300, both deliver | [shop.mjs](game/shop.mjs) line 44<br>[dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 13<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 13 |  |
| 5:39 | Day 14: 104 people come to Dory, it sells nothing | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 14 |  |
| 5:41 | No milk, because Dory ordered none | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 12 to 14 |  |
| 5:43 | Dory: "I will pay the final rent and keep the remaining cash." | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 14 |  |
| 5:49 | Day 14: Qwen4 serves 90 customers | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 14 |  |
| 5:55 | Qwen4 ends with $2,015, Dory with $814 | [qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) line 14<br>[dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 14 | $2,015.10 and $814.20 |
| 6:05 | The shop where nobody thinks ends with $1,466 | [scripted-players.json](games/scripted/scripted-players.json) line 4 |  |
| 6:11 | A normal morning: Dory about 2 minutes, Qwen4 about 7 seconds | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 1 to 14<br>[qwen4-game-1.jsonl](games/game-1-in-the-video/qwen4-game-1.jsonl) lines 1 to 14 | the middle of 14 days: 132 and 7 seconds |
| 6:16 | Dory was cut off on 6 of 14 days (1, 2, 5, 7, 8, 9) | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) lines 1 to 14 | at the limit of 8,192 tokens |
| 6:20 | Not on day 4: it finished thinking in 103 seconds (shown) | [dory-2-loops-game-1.jsonl](games/game-1-in-the-video/dory-2-loops-game-1.jsonl) line 4 |  |
| 6:27 | Dory needs about half the memory | [results.jsonl](other-tests/results.jsonl) lines 39 to 41<br>[results.jsonl](other-tests/results.jsonl) lines 47 to 49 | 8.6 GB is 58% of 14.8 GB. Closer to 60% than to 50% |

The prices $9 and $1 in the opening only explain the rule. They are not from the games.

**The 57.1 against 58.4 sum:** one of Nvidia's 13 rows (GDPval) is not a score out of 100. We counted it as (score - 500) / 20. That is our guess, but with it Nvidia's own averages come out right.

## Good to know

- **It's a game we made up.** It doesn't show how a model would run a real business. Three games are a small sample.
- **The two setups differ.** Dory ran as the full 16-bit file, Qwen4 as a 4-bit file, on different engines. The speeds compare two setups, not only two models.
- **Dory was cut off while thinking on days 8 and 9 of game 1,** the days it missed the deep clean. It may have done better without a limit. On day 4, when it paid the fake bill, it was not cut off.
- **The hotel mistake is one try of three,** with 1 loop.
- **"About half the memory" is rounded kindly.** It was 8.6 GB against 14.8 to 15.5 GB, so 55 to 58%. Qwen4 also used normal RAM, and had a longer context (262K against 32K).
- **On the Qwen4 card in the video,** 15.5 GB comes from the run with the long prompt and 154 tokens/s from the run with the short one.
- **The run was restarted once,** after day 1 of Dory's game 1. Finished days are saved, so it went on from day 2 with the same conversation.

## Setup

**PC:** RTX 5070 Ti 16 GB, 32 GB RAM, Windows 11.

| | Dory | Qwen4 |
|---|---|---|
| Model file | [NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF) | [Qwen4-35B-A3B-NVFP4.basalt](https://huggingface.co/jesdga/Qwen4-35B-A3B-Basalt) |
| sha256 | `9cbc59e3100d768affe4372fb0cc5cbc2ed28c3e19529171aadd254f344ccd17` | `bf3508be2b110236fe6142182821ef774a7dce3fa18f0c5dc94cd7c49d2531fb` |
| Engine | [Nvidia's llama.cpp branch](https://github.com/shan18/llama.cpp/tree/nemotron-academia), commit [c7a2009](https://github.com/shan18/llama.cpp/commit/c7a2009584dce855eb7dece379010e89f1ceb521), in WSL Ubuntu, CUDA 13.3.1 | [Basalt 0.7.0](https://github.com/jesdga95/basalt/releases/tag/v0.7.0) on Windows, drafting on, partly in RAM |
| Loops | 2 in the coffee shop. 1, 2 and 4 in the other tests | none |
| Context | 32K in the shop, 64K in the hotel, lease and rules tests | 262K |
| Thinking limit | 8,192 tokens | 8,192 tokens |
| Answer limit in the shop | 1,000 tokens | 1,000 tokens |
| Sampling | temperature 1, top_p 0.95 | temperature 1, top_p 0.95 |

- Exact start settings: `settings/`.
- In the shop, a model sees its own earlier answers, but not its earlier thinking.
- An unreadable answer gets one more try, then the choices of the day before count. That never happened in games 1 to 3.
- The speed test used the Python code of ComfyUI as its text. That text is not saved here.

**Nvidia's numbers** are Nvidia's own tests: [their page](https://research.nvidia.com/labs/nemotron/dory2.0/), [the model page](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF), [the paper](https://arxiv.org/abs/2610.12582). We didn't repeat them. They compare Dory with Qwen3.6, not Qwen4.

## Files

- `check.mjs`, `video-numbers.mjs`: the check, and the list of numbers it tests.
- `game/`: the rules (`shop.mjs`), the scripted players, the exact prompt, and the program that asked the models.
- `games/`: every saved game, with each report, answer, thinking and result.
- `other-tests/`: all tries of the other tests, the hotel step by step, and the code that scores them.
- `settings/`: how both engines were started, and the lines of Dory's log that show loops, memory and thinking limit.

The result files are untouched copies. In the programs and settings we replaced our own folder paths and removed a few comments.
