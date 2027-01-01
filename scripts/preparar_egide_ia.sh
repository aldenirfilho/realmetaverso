#!/usr/bin/env bash
# Dependências imutáveis e verificadas antes de abrir o modelo. Sem chaves de API.
set -euo pipefail
cd "$1"
fetch() {
  curl --proto '=https' --proto-redir '=https' -fsSL --max-time 300 --retry 2 --retry-max-time 360 --output "$2" "$1"
  echo "$3  $2" | sha256sum --check
}
fetch 'https://github.com/ggml-org/llama.cpp/releases/download/b13895/llama-b13895-bin-ubuntu-x64.tar.gz' motor.tar.gz \
  81ceae9d635a396eb11a4e4d57249a70f5a59861aa32b8f43ff191abae753ae3
tar --no-same-owner -xzf motor.tar.gz
fetch 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf' modelo.gguf \
  6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e
touch verificado
