# Dockerfile for Vira Intelligence — multi-stage build
# Stage 1: Build frontend + server bundle
FROM node:22-alpine AS builder

WORKDIR /app

# Install build deps
RUN apk add --no-cache python3 make g++

# Copy package files and install
COPY package*.json ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# Stage 2: Production runtime
FROM node:22-alpine AS runner

WORKDIR /app

# Install runtime deps only (sqlite3 needs python+make for native build)
RUN apk add --no-cache python3 make g++ sqlite-libs

ENV NODE_ENV=production

# Copy package files and install production deps
COPY package*.json ./
RUN npm install --omit=dev

# Copy entire built dist directory (frontend + api/server.js + db/schema.sql)
COPY --from=builder /app/dist ./dist

# Ensure data directory exists for SQLite
RUN mkdir -p /app/data

EXPOSE 8080

CMD ["node", "dist/api/server.js"]
