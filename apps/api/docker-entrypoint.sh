#!/bin/sh
set -e

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "❌ ERROR: DATABASE_URL is not set"
  exit 1
fi

echo "✅ DATABASE_URL is set"
echo "🔄 Running Prisma db:push..."

# Run Prisma db:push to sync schema
pnpm db:push

echo "✅ Database schema synced"
echo "🚀 Starting application..."

# Start the application
exec node dist/apps/api/src/main.js
