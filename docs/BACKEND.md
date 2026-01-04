# Backend DinDin - Documentacao

## Visao Geral

API REST para controle de gastos pessoais.

- **Framework**: NestJS 11
- **Database**: PostgreSQL + Prisma
- **Auth**: JWT + Firebase (Google OAuth)
- **Linguagem**: TypeScript

---

## Estrutura de Pastas

```
apps/api/src/
├── auth/                   # Autenticacao (JWT, Firebase)
│   ├── dto/                # RegisterDto, LoginDto, etc
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   ├── jwt-auth.guard.ts
│   ├── current-user.decorator.ts
│   └── public.decorator.ts
│
├── users/                  # Gerenciamento de usuarios
│   ├── dto/
│   ├── users.controller.ts
│   └── users.service.ts
│
├── categories/             # Categorias de transacoes
│   ├── dto/
│   ├── categories.controller.ts
│   └── categories.service.ts
│
├── transactions/           # Transacoes (gastos/entradas)
│   ├── dto/
│   ├── transactions.controller.ts
│   └── transactions.service.ts
│
├── recurring-transactions/ # Transacoes recorrentes
│   ├── dto/
│   ├── recurring-transactions.controller.ts
│   └── recurring-transactions.service.ts
│
├── summary/                # Resumos e agregacoes
│   ├── summary.controller.ts
│   └── summary.service.ts
│
├── goals/                  # Metas financeiras
│   ├── dto/
│   ├── goals.controller.ts
│   └── goals.service.ts
│
├── prisma/                 # Prisma service e types
├── crypto/                 # Criptografia de dados
├── firebase/               # Integracao Firebase Auth
│
├── app.module.ts           # Modulo raiz
└── main.ts                 # Bootstrap
```

---

## Endpoints

### Auth

| Metodo | Endpoint | Body | Resposta | Auth |
|--------|----------|------|----------|------|
| POST | `/auth/register` | `{ email, password, name }` | `{ user, accessToken, refreshToken }` | Publico |
| POST | `/auth/login` | `{ email, password }` | `{ user, accessToken, refreshToken }` | Publico |
| POST | `/auth/firebase` | `{ idToken }` | `{ user, accessToken, refreshToken }` | Publico |
| POST | `/auth/refresh` | `{ refreshToken }` | `{ accessToken, refreshToken }` | Publico |
| POST | `/auth/logout` | `{ refreshToken }` | `{ success: true }` | JWT |
| POST | `/auth/logout-all` | - | `{ success: true }` | JWT |
| GET | `/auth/me` | - | `User` | JWT |
| GET | `/auth/accounts` | - | `{ hasPassword, accounts[] }` | JWT |
| POST | `/auth/accounts/:provider/unlink` | - | `{ success: true }` | JWT |

### Users

| Metodo | Endpoint | Body | Resposta |
|--------|----------|------|----------|
| GET | `/users/me` | - | `User` |
| PATCH | `/users/me` | `{ name?, avatarUrl? }` | `User` |
| GET | `/users/me/streak` | - | `StreakInfo` |
| POST | `/users/me/request-deletion` | - | `{ success, scheduledDeletionAt }` |
| POST | `/users/me/cancel-deletion` | - | `{ success: true }` |

### Categories

| Metodo | Endpoint | Query/Body | Resposta |
|--------|----------|------------|----------|
| GET | `/categories` | `?type=expense\|income` | `Category[]` |
| POST | `/categories` | `{ name, emoji, color, type }` | `Category` |

### Transactions

| Metodo | Endpoint | Query/Body | Resposta |
|--------|----------|------------|----------|
| GET | `/transactions` | `?startDate&endDate&type&categoryId&page&limit` | `{ data, total, page }` |
| GET | `/transactions/:id` | - | `Transaction` |
| POST | `/transactions` | `CreateTransactionDto` | `Transaction` |
| PUT | `/transactions/:id` | `UpdateTransactionDto` | `Transaction` |
| DELETE | `/transactions/:id` | - | `{ success: true }` |

### Recurring Transactions

| Metodo | Endpoint | Body | Resposta |
|--------|----------|------|----------|
| GET | `/recurring-transactions` | - | `RecurringTransaction[]` |
| GET | `/recurring-transactions/:id` | - | `RecurringTransaction` |
| POST | `/recurring-transactions` | `CreateRecurringTransactionDto` | `RecurringTransaction` |
| PUT | `/recurring-transactions/:id` | `UpdateRecurringTransactionDto` | `RecurringTransaction` |
| PATCH | `/recurring-transactions/:id/pause` | - | `RecurringTransaction` |
| PATCH | `/recurring-transactions/:id/resume` | - | `RecurringTransaction` |
| DELETE | `/recurring-transactions/:id` | - | `{ success: true }` |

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
| POST | `/goals` | `CreateGoalDto` | `Goal` |
| PATCH | `/goals/:id` | `UpdateGoalDto` | `Goal` |
| DELETE | `/goals/:id` | - | `{ success: true }` |

---

## DTOs

### RegisterDto
```typescript
{
  email: string;      // email valido
  password: string;   // min 6, max 100
  name: string;       // min 2, max 50
}
```

### LoginDto
```typescript
{
  email: string;
  password: string;
}
```

### FirebaseLoginDto
```typescript
{
  idToken: string;    // Token do Firebase
}
```

### CreateTransactionDto
```typescript
{
  type: "income" | "expense";
  amount: number;       // em centavos, min 1
  description: string;  // max 200
  categoryId: string;
  date?: string;        // YYYY-MM-DD (default: hoje)
}
```

### QueryTransactionsDto
```typescript
{
  startDate?: string;   // YYYY-MM-DD
  endDate?: string;     // YYYY-MM-DD
  type?: "income" | "expense";
  categoryId?: string;
  page?: number;        // default: 1
  limit?: number;       // default: 20
}
```

### CreateRecurringTransactionDto
```typescript
{
  type: "income" | "expense";
  amount: number;       // em centavos
  description: string;  // max 200
  categoryId: string;
  dayOfMonth: number;   // 1-31
  startDate?: string;   // YYYY-MM-DD
  endDate?: string;     // YYYY-MM-DD (null = indefinido)
}
```

### CreateGoalDto
```typescript
{
  title: string;
  emoji: string;
  targetAmount: number;  // em centavos
  deadline: string;      // YYYY-MM-DD
  type: "weekly" | "monthly" | "event";
}
```

### CreateCategoryDto
```typescript
{
  name: string;
  emoji: string;
  color: string;   // hex (#FF6B6B)
  type: "income" | "expense";
}
```

---

## Database Schema (Prisma)

### User
```prisma
model User {
  id                   String    @id @default(uuid())
  email                String?   // DEPRECATED
  emailHash            String?   @unique
  emailEncrypted       String?
  password             String?
  name                 String
  avatarUrl            String?
  registrationProvider String    @default("email")
  streak               Int       @default(0)
  longestStreak        Int       @default(0)
  lastActiveDate       DateTime?
  scheduledDeletionAt  DateTime?
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt
}
```

### Category
```prisma
model Category {
  id        String       @id @default(uuid())
  name      String
  emoji     String
  color     String
  type      CategoryType // income | expense
  isDefault Boolean      @default(false)
  userId    String?      // null = categoria default
}
```

### Transaction
```prisma
model Transaction {
  id                     String          @id @default(uuid())
  type                   TransactionType // income | expense
  amount                 Int             // centavos
  description            String
  date                   DateTime        @db.Date
  categoryId             String
  userId                 String
  recurringTransactionId String?         // se veio de recorrente
  createdAt              DateTime        @default(now())
}
```

### RecurringTransaction
```prisma
model RecurringTransaction {
  id              String                     @id @default(uuid())
  type            TransactionType
  amount          Int
  description     String
  categoryId      String
  dayOfMonth      Int                        // 1-31
  userId          String
  status          RecurringTransactionStatus // active | paused
  startDate       DateTime                   @db.Date
  endDate         DateTime?                  @db.Date
  lastGeneratedAt DateTime?
}
```

### Goal
```prisma
model Goal {
  id            String   @id @default(uuid())
  title         String
  emoji         String
  targetAmount  Int      // centavos
  currentAmount Int      @default(0)
  deadline      DateTime @db.Date
  type          GoalType // weekly | monthly | event
  isCompleted   Boolean  @default(false)
  userId        String
}
```

---

## Seguranca

### Rate Limiting
```typescript
// Configurado no AppModule
ThrottlerModule.forRoot({
  throttlers: [
    { name: "short",  ttl: 1000,    limit: 10   },  // 10 req/seg
    { name: "medium", ttl: 60000,   limit: 100  },  // 100 req/min
    { name: "long",   ttl: 3600000, limit: 1000 },  // 1000 req/hora
  ],
})
```

### Autenticacao
- JWT Guard global (todas rotas protegidas por padrao)
- Decorator `@Public()` para rotas publicas
- Decorator `@CurrentUser()` para obter usuario logado
- Refresh tokens com rotacao automatica
- Suporte a Firebase Auth (Google OAuth)

### Criptografia
- Emails criptografados com AES-256-GCM
- Hash de emails para buscas (SHA-256)
- Senhas com bcrypt

### Soft Delete
- Usuarios solicitam exclusao via `/users/me/request-deletion`
- `scheduledDeletionAt` marcado para 30 dias no futuro
- Cron job deleta contas apos a data
- Usuario pode cancelar via `/users/me/cancel-deletion`

---

## Variaveis de Ambiente

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/dindin"

# JWT
JWT_SECRET="sua-chave-secreta"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Criptografia
ENCRYPTION_KEY="chave-32-bytes-base64"

# Firebase
FIREBASE_PROJECT_ID="seu-projeto"
FIREBASE_CLIENT_EMAIL="firebase@seu-projeto.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# Server
API_PORT=3001
API_HOST=0.0.0.0
```

---

## Comandos

```bash
# Desenvolvimento
pnpm dev:api          # API na porta 3001

# Database
pnpm db:generate      # Gerar Prisma client
pnpm db:push          # Aplicar schema
pnpm db:seed          # Popular com dados iniciais

# Build
pnpm build:api        # Build da API

# Monorepo
pnpm dev              # Frontend + Backend
pnpm build            # Build completo
```

---

## Docker

```dockerfile
# Build
docker build -f apps/api/Dockerfile -t dindin-api .

# Run
docker run -p 3001:3001 --env-file .env dindin-api
```

Imagens publicadas:
- `biellil/dindin:api-latest`
- `biellil/dindin:api-{version}`

---

## Exemplos de Uso

### Gerenciamento de Contas OAuth (Account Linking)

O sistema suporta vincular multiplas contas OAuth ao mesmo usuario.

#### 1. Criar conta com email/senha

```bash
POST /auth/register
{
  "email": "joao@gmail.com",
  "password": "senha123",
  "name": "João"
}

# Resposta:
{
  "user": { "id": "...", "email": "joao@gmail.com", ... },
  "accessToken": "...",
  "refreshToken": "..."
}
```

#### 2. Vincular conta Google (mesmo email)

```bash
# Usuario faz login com Google (mesmo email)
POST /auth/firebase
{
  "idToken": "google-firebase-token..."
}

# Sistema automaticamente:
# - Detecta que ja existe usuario com email "joao@gmail.com"
# - Vincula conta Google ao usuario existente
# - Retorna tokens de acesso

# Resposta:
{
  "user": { "id": "...", "email": "joao@gmail.com", ... },
  "accessToken": "...",
  "refreshToken": "..."
}
```

#### 3. Listar contas vinculadas

```bash
GET /auth/accounts
Authorization: Bearer {accessToken}

# Resposta:
{
  "hasPassword": true,  # Usuario tem senha configurada
  "accounts": [
    {
      "id": "acc-1",
      "provider": "google.com",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

#### 4. Desvincular conta OAuth

```bash
POST /auth/accounts/google.com/unlink
Authorization: Bearer {accessToken}

# Resposta:
{ "success": true }

# NOTA: Nao e possivel desvincular se for o unico metodo de login!
# Erro se usuario nao tem senha E so tem 1 conta OAuth:
{
  "statusCode": 409,
  "message": "Nao e possivel desvincular o unico metodo de login. Configure uma senha primeiro."
}
```

#### 5. Fluxo completo: Usuario com multiplas contas

```bash
# 1. Cria conta com Google
POST /auth/firebase { idToken: "..." }
# Usuario criado SEM senha, COM conta Google

# 2. Tenta desvincular Google (ERRO - unico metodo)
POST /auth/accounts/google.com/unlink
# Erro 409: "Configure uma senha primeiro"

# 3. Configura senha via settings (endpoint futuro)
PATCH /users/me/password { newPassword: "senha123" }

# 4. Agora pode desvincular
POST /auth/accounts/google.com/unlink
# Sucesso! Usuario agora so tem email/senha

# 5. Pode vincular Apple tambem
POST /auth/firebase { idToken: "apple-token..." }
# Usuario agora tem: email/senha + Apple
```

---

## Testes

```bash
# Unit tests
pnpm --filter @dindin/api test

# E2E tests
pnpm --filter @dindin/api test:e2e

# Coverage
pnpm --filter @dindin/api test:cov
```

---

## Dependencias Principais

```json
{
  "@nestjs/common": "^11.1.1",
  "@nestjs/config": "^4.1.0",
  "@nestjs/jwt": "^11.0.0",
  "@nestjs/passport": "^11.0.5",
  "@nestjs/schedule": "^6.0.0",
  "@nestjs/throttler": "^6.4.0",
  "@prisma/client": "^6.9.0",
  "bcrypt": "^6.0.0",
  "class-validator": "^0.14.2",
  "firebase-admin": "^13.4.0",
  "passport-jwt": "^4.0.1"
}
```
