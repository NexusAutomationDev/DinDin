# DinDin

App de controle de gastos para jovens. Simples, visual, com emojis.

## Stack

- **Frontend Web**: Next.js 16 + React 19 + Tailwind CSS + shadcn/ui
- **Frontend Mobile**: React Native + Expo
- **Backend**: NestJS 11 + TypeScript
- **Monorepo**: pnpm workspaces + Turborepo
- **Database**: PostgreSQL + Prisma 

## Regras de Desenvolvimento

**IMPORTANTE**: Sempre que editar algo no frontend web (`apps/web`), DEVE fazer as alterações correspondentes no mobile (`apps/mobile`). Isso inclui:
- Componentes
- Lógica de negócio
- Tipos/interfaces
- Chamadas de API
- Correções de bugs

## Documentacao

- [Frontend](./docs/FRONTEND.md) - Tipos, endpoints, componentes
- [Backend](./docs/BACKEND.md) - API, database, autenticacao

## Estrutura

```
DinDin/
├── apps/
│   ├── web/                    # Frontend Web (Next.js) - porta 3000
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
│   ├── mobile/                 # Frontend Mobile (React Native + Expo)
│   │   └── src/
│   │       ├── app/            # Expo Router (file-based routing)
│   │       ├── components/     # Componentes React Native
│   │       └── lib/            # Utilitarios e services
│   │
│   └── api/                    # Backend (NestJS) - porta 3001
│       └── src/                # Modules: auth, users, transactions, etc
│
├── packages/
│   └── shared/                 # Types compartilhados
│       └── src/types.ts        # User, Transaction, Category, Goal, etc
│
├── docs/
│   ├── FRONTEND.md             # Documentacao do frontend
│   └── BACKEND.md              # Documentacao da API
│
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## Configuracao

Crie um arquivo `.env` na raiz do projeto (use `.env.example` como base):

```bash
cp .env.example .env
```

Variaveis:
| Variavel | Descricao |
|----------|-----------|
| `DATABASE_URL` | URL de conexao PostgreSQL |
| `JWT_SECRET` | Chave secreta para JWT |
| `JWT_EXPIRES_IN` | Tempo de expiracao do token |
| `API_PORT` | Porta da API (default: 3001) |
| `API_HOST` | Host da API (default: 0.0.0.0) |
| `TZ` | Fuso horario (default: America/Sao_Paulo) |
| `NEXT_PUBLIC_API_URL` | URL da API para o frontend |

## Comandos

```bash
pnpm dev          # Roda web + api em paralelo
pnpm dev:web      # So frontend (porta 3000)
pnpm dev:api      # So backend (porta 3001)
pnpm build        # Build com cache do Turborepo
pnpm lint         # Lint
pnpm clean        # Limpa node_modules e cache
pnpm db:generate  # Gera Prisma client
pnpm db:push      # Aplica schema no banco
pnpm db:seed      # Popula banco com dados iniciais
```

## Rotas Frontend

| Rota | Descricao | Status |
|------|-----------|--------|
| `/` | Landing page | OK |
| `/dashboard` | Tela principal (saldo, streak, transacoes) | OK |
| `/transactions` | Lista de movimentacoes (URL state) | OK |
| `/summary` | Resumo mensal com graficos | OK |
| `/goals` | Metas rapidas | OK |
| `/settings` | Configuracoes do perfil | OK |
| `/login` | Login com JWT | OK |
| `/register` | Registro de usuario | OK |

## Endpoints Backend

Ver [docs/BACKEND.md](./docs/BACKEND.md) para lista completa.

## Packages

| Package | Nome | Descricao |
|---------|------|-----------|
| apps/web | @dindin/web | Frontend Next.js |
| apps/mobile | @dindin/mobile | Frontend React Native + Expo |
| apps/api | @dindin/api | Backend NestJS |
| packages/shared | @dindin/shared | Types compartilhados |

## Importando shared

```typescript
// No frontend ou backend
import { User, ApiResponse } from "@dindin/shared";
```
### Commit Message Format

```
<emoji> <type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types with Emojis

| Emoji | Type | When to use |
|-------|------|-------------|
| ✨ | **feat** | A new feature |
| 🐛 | **fix** | A bug fix |
| 📝 | **docs** | Documentation only changes |
| 💄 | **style** | Code style/formatting (whitespace, semicolons, etc) |
| ♻️ | **refactor** | Code change that neither fixes a bug nor adds a feature |
| ⚡️ | **perf** | Performance improvements |
| ✅ | **test** | Adding or updating tests |
| 🔧 | **chore** | Changes to build process or auxiliary tools |
| 🏗️ | **build** | Changes that affect the build system or dependencies |
| 🤖 | **ci** | Changes to CI configuration files and scripts |
| ⏪️ | **revert** | Reverts a previous commit |
| 🔒️ | **security** | Security improvements or fixes |

### Examples

```bash
✨ feat: add endpoint to search chats by botIdentifier

🐛 fix(mongodb): resolve connection timeout in service

📝 docs: update API endpoint examples in README

♻️ refactor(database): simplify database iteration logic

⚡️ perf: optimize message query improving time by 30%

✅ test: add unit tests for authentication service

🔧 chore: configure lint-staged and husky for pre-commit

🏗️ build: adjust GitHub Actions workflow for production

🔒️ security: validate JWT tokens before processing requests
```

### Important Rules

**NEVER** include these lines in commits:
```
🤖 Generated with [Claude Code](https://claude.com/claude-code)
Co-Authored-By: Claude <noreply@anthropic.com>
```

**Best Practices:**
- Keep subject line under 72 characters
- Use imperative mood: "add feature" not "added feature"
- Separate subject from body with blank line
- Body explains what and why, not how
- Use footer for breaking changes:
  ```
  BREAKING CHANGE: old endpoint removed
  ```
