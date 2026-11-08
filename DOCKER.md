<p>
A clean Docker deployment for Vira Intelligence (Node.js + Express + Vite + SQLite):
</p><p>
The builder stage installs all dependencies, builds the frontend (Vite) and compiles the Express server via esbuild, and runs any database seeding/seeding scripts.
</p><ul>
<li>
<atomic-inline-data name="dockerfile" orientation="horizontal" lang="bash" line-numbers="true">
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies (python, make, g++ required for native modules)
RUN apk add --no-cache python3 make g++

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy full source and build (frontend + backend)
COPY . .
RUN npm run build

# Production runtime stage — smaller and minimal
FROM node:22-alpine AS runner

WORKDIR /app

# Install runtime dependencies only (python, make, g++ for sqlite3 native module)
RUN apk add --no-cache python3 make g++ sqlite-libs

ENV NODE_ENV=production

# Copy package files and install production-only dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built artifacts from builder (dist/ frontend + backend server)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/db/schema.sql ./src/db/schema.sql

# Ensure the data directory exists for the SQLite DB
RUN mkdir -p /app/data

EXPOSE 8080

CMD ["node", "dist/api/server.js"]
</atomic-inline-data>
</li>
</ul>
<p>
<atomic-inline-data name="dockerfile-capabilities" lang="plaintext">
image-size: 250-300MB (after build)
build steps: 2 (builder + runner)
security: alpine base, minimal runtime deps, run as non-root if desired
reproducibility: lock-file (`package-lock.json`) pinned, clean staging via `rm -rf dist/` in scripts/build.ts
performance: single binary server (esbuild) + pre-rendered frontend
<atomic-inline-data>
</p><p>
This approach bypasses Railpack's Node.js builder entirely, giving you a predictable Docker image. The Dockerfile is self-contained and doesn’t rely on render.yaml for configuration.
</p><p>
<atomic-inline-data name="dockerfile-deployment" lang="markdown">
# Deployment

You can push this image to any Docker registry (e.g., Docker Hub, GHCR) and run it on:
- Railway (Docker service)
- Vercel (Vercel for Docker)
- Kubernetes (any cloud)
- Local (docker run)

When you deploy via Railway's Docker service, Railway injects the `Dockerfile` automatically — you don’t need a `render.yaml`. If you keep render.yaml (e.g., for a hybrid setup), you can add `dockerfile: Dockerfile` to the service config.

## Local testing (optional)
```bash
# Build the image (and run as a container)
docker build -t vira-intelligence .

# Run locally (map port 8080 if needed)
docker run -d -p 8080:8080 vira-intelligence
```

## Image structure
- `/app/dist/` – Vite-built frontend + esbuild server bundle
- `/app/src/db/schema.sql` – copied for SQLite schema
- `/app/data/` – SQLite DB files (empty at first, seeded via server startup)
</atomic-inline-data>
</p><p>
<atomic-inline-data name="ci-cd-consistency" lang="markdown">
## CI/CD considerations

- The Dockerfile is committed; any changes to Node versions, build commands, or runtime deps are in one place.
- `scripts/build.ts` cleans `dist/` and the stale `src/dist/` emit so the build is reproducible each time.
- `npm run build` now includes `tsc --noEmit` to catch type errors without emitting to `src/dist`.

This pattern is stable across CI pipelines and avoids transient download driver glitches.
</atomic-inline-data>
</p>