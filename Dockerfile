# syntax=docker/dockerfile:1
# Painel do portfólio (BL-21, ADR-003): `vite --mode admin` num contêiner.
# Sobe com `docker compose up --build`; a porta fica só em 127.0.0.1 (compose.yaml).
ARG NODE_IMAGE=node:22-alpine
FROM ${NODE_IMAGE}

ENV NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_AUDIT=false

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
# Rede com proxy que inspeciona TLS: passe o certificado como segredo de build "ca"
# (fica só durante este passo, não entra na imagem).
RUN --mount=type=secret,id=ca,required=false,uid=1000 \
    if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; \
    npm ci && npm cache clean --force

COPY --chown=node:node . .

EXPOSE 5173
# 0.0.0.0 só dentro do contêiner: quem limita o acesso à máquina é a porta 127.0.0.1 do compose.
CMD ["node", "node_modules/vite/bin/vite.js", "--mode", "admin", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]
