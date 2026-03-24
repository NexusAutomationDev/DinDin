# Technology Stack

**Analysis Date:** 2026-03-24

## Languages

**Primary:**
- TypeScript 5.x - Used across all apps (web, mobile, API) and shared packages
- JavaScript (JSX/TSX) - React and React Native components

**Secondary:**
- SQL - PostgreSQL queries via Prisma ORM

## Runtime

**Environment:**
- Node.js (pnpm 10.26.2 configured as package manager)

**Package Manager:**
- pnpm 10.26.2 - Workspace monorepo manager
- Lockfile: `pnpm-lock.yaml`

## Frameworks

**Core:**
- Next.js 16.1.1 - Web frontend (port 3000)
- React 19.2.3 - UI library (pinned via pnpm overrides)
- Expo Router 6.0.21 - Mobile file-based routing

**Mobile:**
- React Native 0.81.5 - Native mobile development
- Expo 54.0.31 - Managed React Native platform

**Backend:**
- NestJS 11.0.0 - Backend framework (port 3001)
- Express.js adapter for HTTP server
- Prisma ORM for data access

**UI Components:**
- shadcn/ui - Web component library (Radix UI + Tailwind CSS)
- Tailwind CSS 4.x - Utility-first CSS framework
- Radix UI - Accessible component primitives
- react-native-reanimated 4.1.1 - Mobile animations

**Build/Dev:**
- Turbo 2.7.2 - Monorepo build orchestration
- NestJS CLI 11.0.0 - Backend build tooling
- dotenv-cli 11.0.0 - Environment variable management

## Key Dependencies

**Database:**
- Prisma 7.2.0 - ORM for PostgreSQL
- @prisma/client 7.2.0 - Database client
- @prisma/adapter-pg 7.2.0 - PostgreSQL adapter
- pg 8.16.3 - PostgreSQL driver

**Authentication:**
- @nestjs/jwt 11.0.2 - JWT generation
- passport 0.7.0, passport-jwt 4.0.1 - Auth middleware
- bcrypt 6.0.0 - Password hashing
- firebase 12.7.0 - Client Firebase SDK
- firebase-admin 13.6.0 - Server Firebase SDK

**Backend Framework:**
- @nestjs/common 11.0.0 - NestJS core
- @nestjs/config 4.0.2 - Configuration management
- @nestjs/platform-express 11.0.0 - Express adapter
- @nestjs/throttler 6.5.0 - Rate limiting
- @nestjs/schedule 6.1.0 - Scheduled tasks
- @nestjs/axios 4.0.1 - HTTP client
- axios 1.13.2 - HTTP client library
- helmet 8.1.0 - Security headers

**External APIs:**
- openai 6.29.0 - OpenAI GPT API
- mercadopago 2.12.0 - Payment gateway
- firebase - Third-party auth provider

**Form & Validation:**
- react-hook-form 7.69.0 - Form management
- class-validator 0.14.3 - Backend validation
- zod 4.2.1 - Schema validation

**UI & Visualization:**
- recharts 3.6.0 - Financial charts
- framer-motion 12.23.26 - Animations (web)
- lucide-react 0.562.0 - Icons (web)
- sonner 2.0.7 - Toast notifications
- date-fns 4.1.0 - Date manipulation

**PWA & Storage:**
- next-pwa 5.6.0 - PWA support
- idb 8.0.3 - IndexedDB wrapper (web)
- workbox-* 7.4.0 - Caching strategies
- @react-native-async-storage/async-storage 2.2.0 - Mobile storage

**Code Quality:**
- ESLint 9.39.2 - Linting
- @typescript-eslint/* 8.50.1 - TypeScript linting

## Configuration

**Environment Variables:**
- `DATABASE_URL` - PostgreSQL with PgBouncer support
- `DIRECT_URL` - Direct PostgreSQL for migrations
- `JWT_SECRET` - JWT signing key
- `JWT_EXPIRES_IN` - Token expiration (default: 7d)
- `ENCRYPTION_KEY` - AES-256 encryption key
- `API_PORT` - Backend port (default: 3001)
- `API_HOST` - Backend host (default: 0.0.0.0)
- `CORS_ORIGINS` - Allowed CORS origins
- `TZ` - Timezone (default: America/Sao_Paulo)
- `NEXT_PUBLIC_API_URL` - Frontend API URL
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `NEXT_PUBLIC_FIREBASE_*` - Firebase client config
- `OPENAI_API_KEY` - OpenAI authentication
- `TAVILY_API_KEY` - Web search API
- `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_PUBLIC_KEY`
- `MERCADOPAGO_WEBHOOK_SECRET`
- `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`

**Build Files:**
- `turbo.json` - Turborepo configuration
- `pnpm-workspace.yaml` - Workspace configuration
- `tsconfig.json` - TypeScript configuration
- `.env.example` - Environment template

## Platform Requirements

**Development:**
- Node.js with pnpm 10.26.2
- PostgreSQL database
- Firebase project (Google/Apple OAuth)
- OpenAI API key
- MercadoPago credentials

**Production:**
- Docker & Docker Compose
- PostgreSQL database
- All external API credentials
- HTTPS for secure communication

---

*Stack analysis: 2026-03-24*
