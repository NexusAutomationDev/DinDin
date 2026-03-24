# External Integrations

**Analysis Date:** 2026-03-24

## APIs & External Services

**Authentication & Identity:**
- Firebase Authentication (Google, Apple OAuth)
  - SDK: firebase-admin 13.6.0 (backend), firebase 12.7.0 (client)
  - Implementation: `apps/api/src/firebase/firebase.service.ts`
  - Auth: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
  - Features: ID token verification, user profile retrieval, push notifications

**Payments & Subscriptions:**
- MercadoPago - Credit card payments and subscriptions
  - SDK: mercadopago 2.12.0
  - Implementation: `apps/api/src/payments/mercadopago.service.ts`
  - Auth: `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_PUBLIC_KEY`, `MERCADOPAGO_WEBHOOK_SECRET`
  - Endpoints: POST `/api/payments/checkout`, POST `/api/payments/webhook`
  - Features: Checkout Pro, payment status, webhook signature validation

**AI & Conversational:**
- OpenAI GPT API - AI financial assistant
  - SDK: openai 6.29.0
  - Implementation: `apps/api/src/ai/ai.service.ts`
  - Auth: `OPENAI_API_KEY`
  - Features: Chat completions, function calling (20+ tools), vision, file processing

- Tavily Search - Web search for current data
  - API: https://api.tavily.com/search
  - Auth: `TAVILY_API_KEY`
  - Features: Web search with answer summaries

**Workflow Automation:**
- n8n - Workflow automation for budget alerts
  - Integration: Webhook-based
  - Auth: `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`
  - Implementation: `apps/api/src/budgets/budgets.service.ts`
  - Events: budget_exceeded

## Data Storage

**Databases:**
- PostgreSQL - Primary relational database
  - Connection: `DATABASE_URL` (with PgBouncer), `DIRECT_URL` (direct)
  - Client: Prisma 7.2.0 with @prisma/adapter-pg
  - Schema: `apps/api/prisma/schema.prisma`
  - Encryption: AES-256 for sensitive user data

**File Storage:**
- Local filesystem only - No cloud storage
- Files processed in-memory by OpenAI API

**Caching:**
- IndexedDB (`idb`) - Web browser cache
- AsyncStorage - Mobile local storage
- No distributed cache (Redis)

## Authentication & Identity

**Auth Provider:**
- Custom JWT + Firebase OAuth hybrid

**Authentication Flow:**
1. Email/password: JWT tokens with bcrypt hashing
2. Google/Apple: Firebase ID token → JWT generation
3. Session: JWT in Authorization header (`Bearer <token>`)
4. Token expiration: Configurable via `JWT_EXPIRES_IN` (default: 7d)
5. Refresh tokens: Stored in `RefreshToken` model

## Webhooks & Callbacks

**Incoming Webhooks:**

1. **MercadoPago Payment Notifications**
   - Endpoint: POST `/api/payments/webhook`
   - Signature: HMAC-SHA256 via `x-signature` header
   - Secret: `MERCADOPAGO_WEBHOOK_SECRET`

**Outgoing Webhooks:**

1. **n8n Workflow Trigger**
   - Endpoint: `N8N_WEBHOOK_URL`
   - Trigger: Budget alerts
   - Signature: HMAC-SHA256 with `N8N_WEBHOOK_SECRET`

2. **Firebase Cloud Messaging (FCM)**
   - Push notifications to device tokens
   - Implementation: `apps/api/src/firebase/firebase.service.ts`

## Environment Configuration

**Required:**
- `DATABASE_URL`, `DIRECT_URL` - PostgreSQL
- `JWT_SECRET`, `ENCRYPTION_KEY` - Security
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `NEXT_PUBLIC_FIREBASE_*` - Firebase client
- `OPENAI_API_KEY` - AI
- `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_PUBLIC_KEY`, `MERCADOPAGO_WEBHOOK_SECRET`

**Optional:**
- `TAVILY_API_KEY` - Web search
- `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` - Automation
- `API_PORT`, `API_HOST`, `CORS_ORIGINS`, `TZ`

## Error Handling & Fallbacks

- Firebase: Graceful degradation if not configured
- OpenAI: Error messages returned as JSON
- MercadoPago: Webhook validation optional if secret missing
- n8n: Silent failure with warning log
- All integrations have try-catch with proper logging

---

*Integration audit: 2026-03-24*
