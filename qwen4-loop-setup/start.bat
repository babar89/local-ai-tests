cd /d "%~dp0"
start "" /b powershell -NoProfile -ExecutionPolicy Bypass -File limit-ram.ps1
llama-server.exe -m Qwen4-35B-A3B-Q4_K_M.gguf ^
 --loop-file looped-qwen4-loop.gguf --loop 3 ^
 -ngl all --fit off --no-op-offload ^
 -ot "blk\.([0-9]|1[01]|3[4-9]|40)\.ffn_.*_exps=CPU" ^
 -c 40960 -n 32000 --cache-ram 0 --parallel 1 --jinja ^
 --load-mode mmap -b 2048 -ub 512 -t 8 --port 8080
pause
