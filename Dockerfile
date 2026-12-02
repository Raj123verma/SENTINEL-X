# ─────────────────────────────────────────────────────────────────────────────
#  SENTINEL-X  –  Frontend Dockerfile
#  Node 20-alpine · Vite · React 18
# ─────────────────────────────────────────────────────────────────────────────

FROM node:20-alpine

# Prevents interactive prompts from npm scripts
ENV CI=true

WORKDIR /app

# ── Install dependencies first (better layer caching) ─────────────────────
COPY package.json package-lock.json* ./
RUN npm install

# ── Copy the rest of the source ───────────────────────────────────────────
COPY . .

# ── Expose Vite dev-server port ───────────────────────────────────────────
EXPOSE 5173

# ── Start Vite dev server bound to all interfaces ─────────────────────────
CMD ["npm", "run", "dev", "--", "--host"]
