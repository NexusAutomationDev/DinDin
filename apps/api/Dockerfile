# Build stage
FROM node:20-slim AS builder

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl

RUN corepack enable && corepack prepare pnpm@10.26.2 --activate

WORKDIR /app

# Copy workspace files
COPY .npmrc pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/api ./apps/api

# Install dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma client (DATABASE_URL dummy for build only)
ENV DATABASE_URL="postgresql://user:pass@localhost:5432/db"
RUN pnpm --filter @dindin/api db:generate

# Build with Turbo
RUN pnpm turbo build --filter=@dindin/api

# Production stage
FROM node:20-slim AS runner

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl

RUN corepack enable && corepack prepare pnpm@10.26.2 --activate

WORKDIR /app

ENV NODE_ENV=production

# Copy workspace structure to preserve pnpm symlink resolution
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-lock.yaml ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/src/ai/prompt.xml ./apps/api/src/ai/prompt.xml
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/prisma.config.ts ./apps/api/
COPY --from=builder /app/apps/api/node_modules/.prisma ./apps/api/node_modules/.prisma

# Copy entrypoint script
COPY apps/api/docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

WORKDIR /app/apps/api

EXPOSE 3001

ENTRYPOINT ["docker-entrypoint.sh"]
