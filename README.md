# DinDin 💰

App de controle de gastos focado em jovens e iniciantes.

## Stack

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **Backend**: NestJS 11 (em desenvolvimento)
- **Estilo**: Tailwind CSS v4 + shadcn/ui
- **Monorepo**: pnpm workspaces + Turborepo
- **Database**: PostgreSQL + Prisma

## Estrutura

```
DinDin/
├── apps/
│   ├── web/                    # Frontend Next.js (porta 3000)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (dashboard)/ # dashboard, transactions, summary, goals
│   │       │   └── (auth)/      # login, register
│   │       ├── components/
│   │       │   ├── ui/          # shadcn/ui
│   │       │   ├── shared/      # Header, Sidebar, MobileNav
│   │       │   └── features/    # dashboard, transactions, summary, goals
│   │       └── lib/
│   │           └── mock/        # Dados fake (temporario)
│   │
│   └── api/                    # Backend NestJS (porta 3001)
│       └── src/
│
├── packages/
│   └── shared/                 # Types compartilhados
│       └── src/types.ts
│
└── docs/
    └── FRONTEND.md             # Documentacao do frontend
```

## Requisitos

- Node.js 18+
- pnpm 10+
- PostgreSQL (para producao)

## Instalacao

```bash
pnpm install
```

## Configuracao

Crie um arquivo `.env` na raiz do projeto:

```bash
cp .env.example .env
```

### Variaveis de Ambiente

| Variavel | Descricao |
|----------|-----------|
| `DATABASE_URL` | URL de conexao PostgreSQL |
| `JWT_SECRET` | Chave secreta para JWT |
| `JWT_EXPIRES_IN` | Tempo de expiracao do token |
| `API_PORT` | Porta da API (default: 3001) |
| `API_HOST` | Host da API (default: 0.0.0.0) |
| `NEXT_PUBLIC_API_URL` | URL da API para o frontend |

## Desenvolvimento

```bash
# Rodar tudo (frontend + backend)
pnpm dev

# Apenas frontend
pnpm dev:web

# Apenas backend
pnpm dev:api
```

## Build

```bash
pnpm build
```

## Database

```bash
# Gerar Prisma client
pnpm db:generate

# Aplicar schema no banco
pnpm db:push

# Popular banco com dados iniciais
pnpm db:seed
```

## Outros Comandos

```bash
# Lint
pnpm lint

# Limpar node_modules e cache
pnpm clean
```

## Rotas Frontend

| Rota | Descricao |
|------|-----------|
| `/` | Landing page |
| `/dashboard` | Tela principal (saldo, streak, transacoes) |
| `/transactions` | Lista de movimentacoes |
| `/summary` | Resumo mensal com graficos |
| `/goals` | Metas rapidas |
| `/settings` | Configuracoes do perfil |
| `/login` | Login |
| `/register` | Registro de usuario |

## Packages

| Package | Nome | Descricao |
|---------|------|-----------|
| apps/web | @dindin/web | Frontend Next.js |
| apps/api | @dindin/api | Backend NestJS |
| packages/shared | @dindin/shared | Types compartilhados |

### Importando shared

```typescript
import { User, ApiResponse } from "@dindin/shared";
```

## Docker

O projeto usa GitHub Actions para build e deploy automatico das imagens Docker:

- `biellil/dindin:api-latest` - Backend
- `biellil/dindin:web-latest` - Frontend

## Documentacao

- [Frontend](docs/FRONTEND.md) - Tipos, endpoints e componentes
- [Backend](docs/BACKEND.md) - API, database e autenticacao
