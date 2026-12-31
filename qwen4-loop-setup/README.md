# Run Looped Qwen4 35B on a 16 GB card (Windows)

Tested on Windows 11 with an RTX 5070 Ti (16 GB) and 32 GB of RAM.

**You need:** an NVIDIA card with 16 GB, 32 GB of RAM, and about 40 GB free on an SSD.

## Set it up

1. Make a new folder: `E:\looped-qwen4`. Any drive works. Use an SSD.

2. Download these into that folder:

   | File | Size | From |
   |---|---|---|
   | `looped-qwen4-llama-win-x64-cuda12.zip` | 0.7 GB | [internet-projects, release llama-4066b9d-loop5](https://github.com/internet-projects/looped-qwen4/releases/tag/llama-4066b9d-loop5) |
   | `Qwen4-35B-A3B-Q4_K_M.gguf` | 35.2 GB | [netprojects on Hugging Face](https://huggingface.co/netprojects/Qwen4-35B-A3B-GGUF) |
   | `start.bat` and `limit-ram.ps1` | small | this page |

3. Right-click the zip and choose **Extract All**. Windows suggests a new subfolder. Delete the last part of the path so it says only `E:\looped-qwen4`, then click **Extract**.

   **Check:** these five files are side by side in `E:\looped-qwen4`, not in a subfolder:
   - `llama-server.exe`
   - `looped-qwen4-loop.gguf`
   - `Qwen4-35B-A3B-Q4_K_M.gguf`
   - `start.bat`
   - `limit-ram.ps1`

4. Close games and 3D web pages.

5. Double-click `start.bat`. If Windows says "The publisher could not be verified", that is because the file was downloaded. Open it in Notepad to see what it does, then click **Run**.

   **Check:** after 10 to 35 seconds the black window says `listening on http://127.0.0.1:8080`. Lines with `unused tensor ... ignoring` are normal.

6. Scroll up to the top of the black window.

   **Check:** you see `qwen4exp loop: 3 passes over layers [12, 28)`. The loop is on.

7. Open http://localhost:8080 in your browser and send a short message.

   **Check:** you get an answer. The first one is slow to start, about 20 seconds. It speeds up over the first few messages.

8. Open Task Manager, **Performance**, then your NVIDIA GPU.

   **Check:** "Dedicated GPU memory" is about 15 GB of 16.

To stop, close the black window.

## Settings you can change

Right-click `start.bat`, choose **Edit**, change the value, save, and start it again.

| Setting | What it does |
|---|---|
| `--loop 3` | How many times the middle layers run. `1` turns the loop off. |
| `-ot "...3[4-9]..."` | Which layers keep their big parts in normal RAM instead of on the card. |
| `-c 40960` | How much text one chat can hold, in tokens. |
| `-n 32000` | The longest reply, thinking included. At the limit it stops, even in the middle of thinking. |
| `--cache-ram 0` | Does not keep old chats in RAM. |
| `--no-op-offload` | Saves memory on the card. Long messages take longer to read. |
| `-t 8` | Processor threads. Use the number of fast cores you have. |
| `--port 8080` | The number in the browser address. |
| `$limitMB = 16000` in `limit-ram.ps1` | The most RAM the server may hold. |

Leave the other settings as they are.

## If it fails

| Problem | Do this |
|---|---|
| Out of memory on the card, or the card is full | Change `3[4-9]` to `3[2-9]`. This frees about 1.1 GB on the card and is a little slower. |
| Still too full | Also lower `-c 40960` to `-c 32768` and `-n 32000` to `-n 24000`. (Not tested here.) |
| `llama-server.exe` is not recognized | The zip went into a subfolder. Move its files up, next to `start.bat`. |
| The model file cannot be opened | Check that its name is exactly `Qwen4-35B-A3B-Q4_K_M.gguf`, and that the download finished (35.2 GB). |
| The PC gets slow, RAM is full | Check that `limit-ram.ps1` is next to `start.bat`. Without it, less than 0.4 GB of my 32 GB stayed free. With it, 5.8 GB did. |
| Answers are much slower than below | Close 3D pages and games. One 3D web page took mine from 32 down to 21 tokens a second. |
| The port is already in use | Change `--port 8080` to `--port 8081` and open http://localhost:8081. |

## What I measured

Four short replies of 400 tokens after each start. Speed is decode, in tokens a second.

| Start | Card memory | First reply | Best reply |
|---|---|---|---|
| `--loop 3`, `3[4-9]` (this file) | 15,330 MiB | 21.6 | 29.5 |
| `--loop 3`, `3[2-9]` | 14,206 MiB | 11 to 20 | 27.8 |
| `--loop 1`, `3[4-9]` (loop off) | 14,394 MiB | 23.8 | 35.5 |

In long runs, once everything is warmed up, the first one reaches about 32 and loop off about 38.

## Credits and licences

- The loop: [Jason Titus](https://huggingface.co/sliderforthewin/Looped-Qwen4-35B-A3B), MIT.
- The server with the loop inside: [internet-projects](https://github.com/internet-projects/looped-qwen4), built on [llama.cpp](https://github.com/ggml-org/llama.cpp), MIT.
- The model: Qwen4 35B by the Qwen team, file by [netprojects](https://huggingface.co/netprojects/Qwen4-35B-A3B-GGUF). See its page for the licence.
