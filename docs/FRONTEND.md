# Frontend DinDin - Documentacao

## Visao Geral

App de controle de gastos focado em jovens/iniciantes.

- **Framework**: Next.js 16 + React 19
- **Estilo**: Tailwind CSS v4 + shadcn/ui
- **Estado**: TanStack Query (preparado para API)
- **Linguagem**: TypeScript

---

## Estrutura de Pastas

```
apps/web/src/
├── app/
│   ├── (dashboard)/           # Rotas protegidas
│   │   ├── dashboard/         # Tela principal
│   │   ├── transactions/      # Lista de transacoes
│   │   ├── summary/           # Resumo mensal
│   │   ├── goals/             # Metas
│   │   ├── settings/          # Configuracoes
│   │   └── layout.tsx         # Layout com header/nav
│   ├── (auth)/                # Rotas de auth (placeholder)
│   │   ├── login/
│   │   └── register/
│   ├── api/health/            # Health check
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Landing page
│
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── shared/                # Header, Sidebar, MobileNav
│   └── features/
│       ├── dashboard/         # BalanceCard, DailySummary, etc
│       ├── transactions/      # TransactionList, QuickAddSheet
│       ├── summary/           # DonutChart, CategoryBreakdown
│       └── goals/             # GoalCard, GoalForm
│
├── lib/
│   ├── mock/                  # Dados fake (temporario)
│   │   ├── categories.ts
│   │   ├── transactions.ts
│   │   ├── user.ts
│   │   └── index.ts
│   └── utils.ts               # Funcoes utilitarias
│
└── hooks/                     # Custom hooks (a criar)
```

---

## Tipos (packages/shared/src/types.ts)

### TransactionType
```typescript
type TransactionType = "income" | "expense";
```

### CategoryType
```typescript
type CategoryType = "income" | "expense";
```

### GoalType
```typescript
type GoalType = "weekly" | "monthly" | "event";
```

### User
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  streak: number;
  lastActiveDate?: string;
  scheduledDeletionAt?: string | null; // Data agendada para exclusao (30 dias apos solicitacao)
  createdAt: Date;
  updatedAt: Date;
}
```

### Category
```typescript
interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;          // hex color
  type: CategoryType;
}
```

### Transaction
```typescript
interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;         // em centavos (R$ 35,00 = 3500)
  description: string;
  categoryId: string;
  category?: Category;
  date: string;           // YYYY-MM-DD
  createdAt: Date;
}
```

### CreateTransactionDTO
```typescript
interface CreateTransactionDTO {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  date?: string;          // default = hoje
}
```

### Goal
```typescript
interface Goal {
  id: string;
  title: string;
  emoji: string;
  targetAmount: number;   // em centavos
  currentAmount: number;
  deadline: string;       // YYYY-MM-DD
  type: GoalType;
  isCompleted: boolean;
  createdAt: Date;
}
```

### CreateGoalDTO
```typescript
interface CreateGoalDTO {
  title: string;
  emoji: string;
  targetAmount: number;
  deadline: string;
  type: GoalType;
}
```

### DailySummary
```typescript
interface DailySummary {
  date: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
}
```

### MonthlySummary
```typescript
interface MonthlySummary {
  month: string;          // YYYY-MM
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: CategorySummary[];
  topExpenseCategory?: CategorySummary;
  insight: string;        // "Voce gastou 40% com Alimentacao"
}
```

### CategorySummary
```typescript
interface CategorySummary {
  categoryId: string;
  category: Category;
  total: number;
  percentage: number;
  count: number;
}
```

### StreakInfo
```typescript
interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  isActiveToday: boolean;
}
```

### ApiResponse
```typescript
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

---

## Endpoints Esperados do Backend (NestJS)

### Auth
| Metodo | Endpoint | Body | Resposta |
|--------|----------|------|----------|
| POST | `/auth/register` | `{ email, password, name }` | `User` |
| POST | `/auth/login` | `{ email, password }` | `{ user, token }` |
| GET | `/auth/me` | - | `User` |

### Users
| Metodo | Endpoint | Body | Resposta |
|--------|----------|------|----------|
| GET | `/users/me` | - | `User` |
| PATCH | `/users/me` | `{ name?, avatarEmoji? }` | `User` |
| GET | `/users/streak` | - | `StreakInfo` |
| POST | `/users/me/request-deletion` | - | `{ success: true, scheduledDeletionAt: string }` |
| POST | `/users/me/cancel-deletion` | - | `{ success: true }` |

> **Soft Delete**: Ao solicitar exclusao, a conta e marcada com `scheduledDeletionAt` (30 dias no futuro).
> Se o usuario fizer login antes dos 30 dias, o campo deve ser limpo automaticamente.
> Um cron job deve deletar permanentemente contas apos a data agendada.

### Categories
| Metodo | Endpoint | Query | Resposta |
|--------|----------|-------|----------|
| GET | `/categories` | `?type=expense\|income` | `Category[]` |
| POST | `/categories` | `{ name, emoji, color, type }` | `Category` |

### Transactions
| Metodo | Endpoint | Query/Body | Resposta |
|--------|----------|------------|----------|
| GET | `/transactions` | `?startDate&endDate&type&categoryId&page&limit` | `{ data: Transaction[], total, page }` |
| GET | `/transactions/:id` | - | `Transaction` |
| POST | `/transactions` | `CreateTransactionDTO` | `Transaction` |
| PUT | `/transactions/:id` | `Partial<CreateTransactionDTO>` | `Transaction` |
| DELETE | `/transactions/:id` | - | `{ success: true }` |

### Summary
| Metodo | Endpoint | Query | Resposta |
|--------|----------|-------|----------|
| GET | `/summary/daily` | `?date=YYYY-MM-DD` | `DailySummary` |
| GET | `/summary/monthly` | `?month=YYYY-MM` | `MonthlySummary` |
| GET | `/summary/balance` | - | `{ balance: number }` |

### Goals
| Metodo | Endpoint | Body | Resposta |
|--------|----------|------|----------|
| GET | `/goals` | - | `Goal[]` |
| GET | `/goals/:id` | - | `Goal` |
| POST | `/goals` | `CreateGoalDTO` | `Goal` |
| PATCH | `/goals/:id` | `Partial<Goal>` | `Goal` |
| DELETE | `/goals/:id` | - | `{ success: true }` |

---

## Categorias Default

### Gastos (expense)
| ID | Nome | Emoji | Cor |
|----|------|-------|-----|
| 1 | Alimentacao | 🍔 | #FF6B6B |
| 2 | Transporte | 🚗 | #4ECDC4 |
| 3 | Lazer | 🎮 | #9B59B6 |
| 4 | Saude | 🏥 | #E74C3C |
| 5 | Educacao | 📚 | #3498DB |
| 6 | Casa | 🏠 | #F39C12 |
| 7 | Roupas | 👕 | #1ABC9C |
| 8 | Outros | 📱 | #95A5A6 |

### Entradas (income)
| ID | Nome | Emoji | Cor |
|----|------|-------|-----|
| 9 | Salario | 💰 | #27AE60 |
| 10 | Freelance | 💼 | #2ECC71 |
| 11 | Presente | 🎁 | #E91E63 |
| 12 | Investimento | 📈 | #00BCD4 |
| 13 | Outros | 💵 | #8BC34A |

---

## Valores em Centavos

**IMPORTANTE**: Todos os valores monetarios sao em **centavos**.

```
R$ 35,00 = 3500
R$ 3.500,00 = 350000
R$ 0,50 = 50
```

O frontend converte para exibicao com a funcao `formatMoney()`:
```typescript
function formatMoney(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}
```

---

## Fluxo de Telas

```
Landing (/)
    |
    v
Dashboard (/dashboard)
    |-- Streak Badge (dias consecutivos)
    |-- Balance Card (saldo total)
    |-- Quick Actions (+ Gastei / + Entrou)
    |-- Daily Summary (entrou/saiu hoje)
    |-- Recent Transactions (ultimas 5)
    |
    +-- QuickAddSheet (modal bottom sheet)
            |-- Amount Input
            |-- Category Picker
            |-- Description Input
            |-- Save Button

Transactions (/transactions)
    |-- Tabs (Todos / Gastos / Entradas)
    |-- Transaction List (agrupado por data)
    |-- Add Buttons (+ Gasto / + Entrada)

Summary (/summary)
    |-- Month Navigator (< dezembro 2024 >)
    |-- Summary Cards (Entrou / Gastei / Sobrou)
    |-- Insight Card ("Voce gastou X% com Y")
    |-- Donut Chart (pizza por categoria)
    |-- Category Breakdown (lista detalhada)

Goals (/goals)
    |-- Goal List
    |   |-- Active Goals
    |   |-- Completed Goals
    |-- Goal Form (bottom sheet)
            |-- Emoji Picker
            |-- Title Input
            |-- Amount Input
            |-- Type Selector
            |-- Deadline Date
```

---

## Componentes Principais

### Dashboard
- `BalanceCard` - Mostra saldo total com icone positivo/negativo
- `DailySummary` - Cards de entrou/saiu do dia
- `RecentTransactions` - Lista das ultimas 5 transacoes
- `QuickActions` - Botoes de adicionar gasto/entrada
- `StreakBadge` - Badge com dias de streak

### Transactions
- `TransactionList` - Lista agrupada por data
- `TransactionCard` - Card individual com emoji, valor, data
- `QuickAddSheet` - Modal para adicionar transacao
- `CategoryPicker` - Grid de categorias com emoji
- `AmountInput` - Input de valor com mascara R$

### Summary
- `MonthlySummaryCard` - Cards de entrou/gastei/sobrou
- `InsightCard` - Card amarelo com insight do mes
- `DonutChart` - Grafico de pizza (recharts)
- `CategoryBreakdown` - Lista com barra de progresso

### Goals
- `GoalCard` - Card com progresso da meta
- `GoalList` - Lista separada por ativas/concluidas
- `GoalForm` - Formulario de nova meta

---

## Dependencias do Frontend

```json
{
  "dependencies": {
    "@dindin/shared": "workspace:*",
    "@hookform/resolvers": "^5.2.2",
    "@tanstack/react-query": "^5.90.12",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.562.0",
    "next": "16.1.1",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-hook-form": "^7.69.0",
    "recharts": "^3.6.0",
    "sonner": "^2.3.0",
    "tailwind-merge": "^3.4.0",
    "zod": "^4.2.1"
  }
}
```

---

## Comandos

```bash
# Desenvolvimento
pnpm dev:web          # Frontend na porta 3000

# Build
pnpm build:web        # Build do frontend

# Monorepo
pnpm dev              # Frontend + Backend em paralelo
pnpm build            # Build de tudo
```

---

## Proximos Passos (Backend)

1. **Auth Module**
   - Register, Login, JWT
   - Middleware de autenticacao

2. **Users Module**
   - CRUD de usuario
   - Calculo de streak

3. **Categories Module**
   - Seed com categorias default
   - CRUD customizado

4. **Transactions Module**
   - CRUD completo
   - Filtros por data, tipo, categoria

5. **Summary Module**
   - Agregacoes diarias e mensais
   - Geracao de insights

6. **Goals Module**
   - CRUD de metas
   - Calculo de progresso

7. **Database**
   - Prisma + PostgreSQL
   - Migrations
   - Seeds

---

## SEO - Aparecer no Google

### O que ja foi feito

- [x] Meta tags completas (title, description, keywords)
- [x] Open Graph para Facebook/WhatsApp
- [x] Twitter Cards
- [x] Canonical URL
- [x] robots.txt (`/robots.txt`)
- [x] Sitemap dinamico (`/sitemap.xml`)
- [x] Structured Data JSON-LD (WebApplication)
- [x] OG Image gerada automaticamente (`/opengraph-image`)

### TODO: Configurar Google Search Console

1. Acesse https://search.google.com/search-console
2. Clique em "Adicionar propriedade"
3. Escolha "Prefixo do URL" e digite: `https://dindin.biellil.com.br`
4. Verifique a propriedade (opcoes):
   - **DNS (recomendado)**: Adicione um registro TXT no seu DNS
   - **Meta tag**: Adicione a tag no `layout.tsx`
   - **Arquivo HTML**: Upload de arquivo na pasta `public/`
5. Apos verificar, va em "Sitemaps" e adicione: `https://dindin.biellil.com.br/sitemap.xml`
6. Aguarde alguns dias para o Google indexar

### TODO: Testar meta tags

- Twitter Card Validator: https://cards-dev.twitter.com/validator
- Facebook Debugger: https://developers.facebook.com/tools/debug/
- Google Rich Results: https://search.google.com/test/rich-results

### TODO: Google Analytics (opcional)

1. Crie conta em https://analytics.google.com
2. Crie uma propriedade GA4
3. Copie o ID de medicao (G-XXXXXXXXXX)
4. Instale no Next.js:

```bash
pnpm --filter @dindin/web add @next/third-parties
```

```tsx
// src/app/layout.tsx
import { GoogleAnalytics } from "@next/third-parties/google";

// No final do body:
<GoogleAnalytics gaId="G-XXXXXXXXXX" />
```

### Dicas para melhorar ranking

- Adicione conteudo na landing page (textos, beneficios)
- Crie uma pagina `/sobre` ou `/como-funciona`
- Consiga backlinks de outros sites
- Mantenha o site rapido (ja esta com SSR/SSG)
- Atualize o sitemap quando adicionar novas paginas publicas
