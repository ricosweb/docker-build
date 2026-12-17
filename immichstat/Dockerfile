# ImmichStat (https://github.com/friendlyFriend4000/ImmichStat), selbst gebaut.
# Grund: Das offizielle Image friendlyfriend/immichstat wird selten neu gebaut und enthält
# veraltete Alpine-/Node-Pakete. Hier: aktuelles node:22-alpine, Pakete aktualisiert und
# die zur Laufzeit unnötigen Paketmanager (npm, corepack, yarn, pnpm) entfernt – sie brachten
# die meisten CVE-Funde (tar, cross-spawn, brace-expansion) mit. Läuft als Benutzer „node“.
# Build-Kontext ist der Quellcode von ImmichStat (Workflow checkt ihn nach ./upstream aus).
# Korrekturen am Code liegen als kleine Node-Skripte in immichstat/patches/.

FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# Eigene Korrekturen (immichstat/patches/*.mjs, vom Workflow nach .ricosweb-patches/ kopiert)
RUN for f in .ricosweb-patches/*.mjs; do [ -e "$f" ] && node "$f"; done; true
RUN pnpm run build && pnpm prune --prod

FROM node:22-alpine
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg /usr/local/bin/pnpm /usr/local/bin/pnpx
WORKDIR /app
COPY --from=builder /app/build build/
COPY --from=builder /app/node_modules node_modules/
COPY --from=builder /app/package.json ./
# Selbsttest beim Bauen: App vorhanden, Paketmanager weg
RUN test -f build/index.js && ! command -v npm && ! command -v corepack
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "build/index.js"]
