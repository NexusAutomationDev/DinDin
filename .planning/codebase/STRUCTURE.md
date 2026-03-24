# Codebase Structure

**Analysis Date:** 2026-03-24

## Directory Layout

```
DinDin/
├── apps/
│   ├── api/                         # NestJS backend (port 3001)
│   │   ├── src/
│   │   │   ├── main.ts              # Entry point
│   │   │   ├── app.module.ts        # Root module
│   │   │   ├── auth/                # Authentication
│   │   │   ├── users/               # User management
│   │   │   ├── categories/          # Categories
│   │   │   ├── transactions/        # Core transactions
│   │   │   ├── recurring-transactions/
│   │   │   ├── scheduled-transactions/
│   │   │   ├── summary/             # Financial reports
│   │   │   ├── goals/               # Savings goals
│   │   │   ├── budgets/             # Budget limits
│   │   │   ├── debts/               # Debt tracking
│   │   │   ├── investments/         # Investments
│   │   │   ├── income-sources/      # Income tracking
│   │   │   ├── badges/              # Achievements
│   │   │   ├── notifications/       # Push notifications
│   │   │   ├── ai/                  # AI assistant
│   │   │   ├── payments/            # MercadoPago
│   │   │   ├── firebase/            # Firebase services
│   │   │   ├── prisma/              # Database service
│   │   │   └── common/              # Guards, decorators
│   │   ├── prisma/
│   │   │   └── schema.prisma        # Data model
│   │   └── package.json
│   │
│   ├── web/                         # Next.js frontend (port 3000)
│   │   ├── src/
│   │   │   ├── app/                 # App Router pages
│   │   │   │   ├── layout.tsx       # Root layout
│   │   │   │   ├── (auth)/          # Login/register
│   │   │   │   ├── (dashboard)/     # Protected routes
│   │   │   │   └── actions/         # Server actions
│   │   │   ├── components/
│   │   │   │   ├── ui/              # shadcn/ui
│   │   │   │   ├── shared/          # Header, Sidebar
│   │   │   │   └── features/        # Feature components
│   │   │   ├── lib/                 # Utilities
│   │   │   ├── providers/           # Context providers
│   │   │   ├── services/            # API services
│   │   │   └── middleware.ts        # Auth routing
│   │   └── package.json
│   │
│   └── mobile/                      # React Native + Expo
│       ├── app/                     # Expo Router
│       ├── components/              # RN components
│       ├── lib/                     # Utilities
│       └── package.json
│
├── packages/
│   └── shared/                      # Shared types
│       └── src/types.ts             # DTOs, interfaces
│
├── docs/
│   ├── FRONTEND.md
│   └── BACKEND.md
│
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── .env.example
└── CLAUDE.md
```

## Key File Locations

**Entry Points:**
- `apps/api/src/main.ts` - Backend bootstrap
- `apps/web/src/app/layout.tsx` - Frontend root
- `apps/mobile/app/` - Mobile entry

**Configuration:**
- `turbo.json` - Build orchestration
- `pnpm-workspace.yaml` - Workspace packages
- `.env.example` - Environment template

**Core Logic:**
- `apps/api/src/app.module.ts` - Module registration
- `apps/api/src/[module]/[module].service.ts` - Business logic
- `apps/web/src/app/actions/[feature].ts` - API calls

**Database:**
- `apps/api/prisma/schema.prisma` - Data model (30+ models)
- `apps/api/src/prisma/prisma.service.ts` - DB wrapper

## Naming Conventions

**Files:**
- Pages: `[feature]/page.tsx`
- Layouts: `[path]/layout.tsx`
- Components: `PascalCase.tsx`
- Services: `camelCase.service.ts`
- Controllers: `camelCase.controller.ts`
- Modules: `camelCase.module.ts`
- DTOs: `camelCase.dto.ts`

**Directories:**
- Feature folders: lowercase (e.g., `transactions`)
- Route groups: parentheses (e.g., `(auth)`, `(dashboard)`)

## Where to Add New Code

**New Feature (e.g., "Savings Milestones"):**
- Backend: `apps/api/src/savings-milestones/`
  - `savings-milestones.module.ts`
  - `savings-milestones.service.ts`
  - `savings-milestones.controller.ts`
  - `dto/create-milestone.dto.ts`
  - Import in `app.module.ts`
- Frontend: `apps/web/src/app/(dashboard)/savings-milestones/page.tsx`
- Components: `apps/web/src/components/features/savings-milestones/`
- Server actions: `apps/web/src/app/actions/savings-milestones.ts`
- Types: `packages/shared/src/types.ts`
- Schema: `apps/api/prisma/schema.prisma`

**New Component:**
- Reusable UI: `apps/web/src/components/ui/`
- Feature-specific: `apps/web/src/components/features/[feature]/`
- Layout shared: `apps/web/src/components/shared/`

**Utilities:**
- Backend: `apps/api/src/common/`
- Frontend: `apps/web/src/lib/`

---

*Structure analysis: 2026-03-24*
