# usage: dory-server.sh <loops> <context> <log> <per_loop|last_loop>   Nvidia's own Linux command, only loops, context, port and the model path differ
# cleaned for publishing: paths are placeholders in <...>, a line about our own tool folders and one that frees memory were removed
cd <folder of Nvidia's llama.cpp branch>
X=""; [ "$2" -gt 65536 ] && X="--cache-ram 0"   # 128K runs: no RAM copies of old prompts
exec ./build-cuda/bin/llama-server -m <folder of the model>/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf --alias dory --host 127.0.0.1 --port 8124 -ngl 999 \
  --ctx-size $2 --parallel 1 --batch-size 512 --ubatch-size 512 --cache-type-k f16 --cache-type-v f16 --flash-attn on --no-context-shift \
  --jinja --reasoning on --temp 1.0 --top-p 0.95 --top-k 0 --min-p 0 --repeat-penalty 1 -lv 4 $X \
  --override-kv "dory2.num_loops=int:$1,dory2.recurrent_kv_cache_mode=str:$4" > "$3" 2>&1
