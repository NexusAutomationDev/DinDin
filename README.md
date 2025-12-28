# DinDin 💰

App de controle de gastos focado em jovens e iniciantes.

## Stack

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **Backend**: NestJS 11 (em desenvolvimento)
- **Estilo**: Tailwind CSS v4 + shadcn/ui
- **Monorepo**: pnpm workspaces + Turborepo

## Estrutura

```
DinDin/
├── apps/
│   ├── web/          # Frontend Next.js
│   └── api/          # Backend NestJS
├── packages/
│   └── shared/       # Tipos compartilhados
└── docs/             # Documentacao
```

## Requisitos

- Node.js 18+
- pnpm 10+

## Instalacao

```bash
pnpm install
```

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

## Documentacao

- [Frontend](docs/FRONTEND.md) - Tipos, endpoints e componentes
