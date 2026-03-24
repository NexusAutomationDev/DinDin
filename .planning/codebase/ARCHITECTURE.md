# Architecture

**Analysis Date:** 2026-03-24

## Pattern Overview

**Overall:** Monorepo with modular NestJS backend, separated frontend web/mobile, and shared types.

**Key Characteristics:**
- Modular backend with feature-based organization (24+ modules)
- Frontend using Next.js 16 server actions for API communication
- Shared TypeScript types across all packages
- Turborepo for build optimization
- Multi-tenant user isolation at database level

## Layers

**Presentation Layer (Web):**
- Location: `apps/web/src/app`
- Contains: Pages, layouts, server actions, components
- Depends on: Shared types, Backend API

**Presentation Layer (Mobile):**
- Location: `apps/mobile/app`
- Contains: React Native screens, components
- Depends on: Shared types, Backend API

**Business Logic Layer (Backend):**
- Location: `apps/api/src/[module]`
- Contains: Services, controllers, DTOs
- Depends on: Database, External services

**Data Access Layer:**
- Location: `apps/api/src/prisma`
- Contains: Prisma schema, database service
- Depends on: PostgreSQL

**Shared Layer:**
- Location: `packages/shared/src/types.ts`
- Contains: User, Transaction, Goal, Badge, DTOs
- Depends on: Nothing (pure types)

## Data Flow

**Transaction Creation:**
1. User fills form in UI
2. Client-side validation
3. Server action `createTransaction()` called
4. Server action calls `POST /api/transactions`
5. Backend validates via DTOs
6. TransactionsService persists to PostgreSQL
7. Triggers badge check, budget calculation, streak update
8. Response returned
9. Frontend revalidates cache

**Authentication Flow:**
1. User registers/logs in via AuthController
2. AuthService validates credentials (bcrypt/Firebase)
3. JwtService generates access + refresh tokens
4. Tokens returned to frontend
5. Frontend stores access_token in cookie
6. JwtAuthGuard validates on protected endpoints
7. TokenBlacklistService handles logout

## Key Abstractions

**Module Pattern (Backend):**
- Each feature has: `[name].module.ts`, `[name].controller.ts`, `[name].service.ts`, `dto/`
- Examples: TransactionsModule, UsersModule, PaymentsModule

**Server Action Pattern (Frontend):**
- Function marked with `"use server"`
- Returns `ActionResult<T>` with `{ success, data?, error? }`
- Uses `revalidatePath()` for cache invalidation

**DTO Pattern (Backend):**
- Class validators: `@IsString()`, `@IsNumber()`, `@IsOptional()`
- NestJS ValidationPipe enforces on all requests

## Entry Points

**Backend API:**
- Location: `apps/api/src/main.ts`
- Port: 3001
- Configures: helmet, CORS, ValidationPipe, JWT guards, rate limiting

**Frontend Web:**
- Location: `apps/web/src/app/layout.tsx`
- Port: 3000
- Root layout wraps with Providers

**Mobile:**
- Location: `apps/mobile/app/`
- Expo Router handles native routing

## Error Handling

**Backend:**
- NestJS exceptions: NotFoundException, BadRequestException, UnauthorizedException
- ValidationPipe returns 400 with field-level errors
- API returns `{ success, data?, error? }`

**Frontend:**
- Server actions catch errors and return `{ success: false, error }`
- Toast notifications via sonner

## Cross-Cutting Concerns

**Logging:**
- Backend: NestJS Logger
- Frontend: Custom logger (dev-only)

**Authentication:**
- JwtAuthGuard on protected endpoints
- `@Public()` decorator excludes routes

**Rate Limiting:**
- ThrottlerModule: 10/sec, 100/min, 1000/hour

**Security:**
- Helmet middleware
- CORS whitelist via `CORS_ORIGINS`

---

*Architecture analysis: 2026-03-24*
