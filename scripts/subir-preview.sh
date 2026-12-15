# subir-preview.sh: funções para os verificar-*.sh que precisam do site de produção rodando.
# Uso (com "source"): subir_preview; depois "$url_preview" responde; o trap do chamador chama parar_preview.
# Constrói em pasta temporária e sobe o preview do Vite (com os cabeçalhos do vercel.json, BL-23).

pid_preview=""
url_preview=""
pasta_preview=""

subir_preview() {
  pasta_preview="$(mktemp -d)"
  node_modules/.bin/vite build --outDir "$pasta_preview/dist" --emptyOutDir --logLevel error
  local porta
  porta="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')"
  # Chama o vite direto (sem npx): assim $! é o próprio servidor e o trap consegue pará-lo.
  node_modules/.bin/vite preview --outDir "$pasta_preview/dist" --port "$porta" --strictPort --host 127.0.0.1 \
    >"$pasta_preview/preview.log" 2>&1 &
  pid_preview=$!
  url_preview="http://127.0.0.1:$porta"
  for _ in $(seq 1 60); do
    if curl -fs -o /dev/null "$url_preview/"; then return 0; fi
    sleep 0.5
  done
  cat "$pasta_preview/preview.log" >&2
  echo "FALHA: o preview não respondeu em $url_preview/" >&2
  return 1
}

parar_preview() {
  if [[ -n "$pid_preview" ]]; then kill "$pid_preview" 2>/dev/null || true; fi
  if [[ -n "$pasta_preview" ]]; then rm -rf "$pasta_preview"; fi
}
