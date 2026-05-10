# Testing Patterns

**Analysis Date:** 2026-03-24

## Current State

**Test Infrastructure:** None implemented

The codebase currently has no test infrastructure configured. No test files, test runners, or testing libraries are installed as project dependencies.

## Identified Gaps

**Backend (NestJS):**
- No unit tests for services
- No integration tests for controllers
- No e2e tests for API endpoints
- No mocking utilities configured

**Frontend Web (Next.js):**
- No component tests
- No hook tests
- No integration tests
- No snapshot testing

**Mobile (React Native):**
- No component tests
- No screen tests
- No navigation tests

**Shared Package:**
- No type validation tests

## Recommended Setup

### Backend Testing (NestJS)

**Dependencies:**
```json
{
  "devDependencies": {
    "@nestjs/testing": "^11.0.0",
    "jest": "^29.x",
    "@types/jest": "^29.x",
    "ts-jest": "^29.x"
  }
}
```

**Configuration:** `jest.config.js`
```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};
```

**Test Pattern:**
```typescript
// transactions.service.spec.ts
describe('TransactionsService', () => {
  let service: TransactionsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();
    service = module.get(TransactionsService);
  });

  it('should create transaction', async () => {
    const result = await service.create(userId, dto);
    expect(result.amount).toBe(dto.amount);
  });
});
```

### Frontend Testing (Next.js)

**Dependencies:**
```json
{
  "devDependencies": {
    "vitest": "^2.x",
    "@testing-library/react": "^16.x",
    "@testing-library/jest-dom": "^6.x",
    "jsdom": "^24.x"
  }
}
```

**Configuration:** `vitest.config.ts`
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
```

**Component Test Pattern:**
```typescript
// TransactionCard.test.tsx
import { render, screen } from '@testing-library/react';
import { TransactionCard } from './TransactionCard';

describe('TransactionCard', () => {
  it('renders transaction amount', () => {
    render(<TransactionCard transaction={mockTransaction} />);
    expect(screen.getByText('R$ 100,00')).toBeInTheDocument();
  });
});
```

### Mobile Testing (React Native)

**Dependencies:**
```json
{
  "devDependencies": {
    "jest": "^29.x",
    "@testing-library/react-native": "^12.x",
    "jest-expo": "^54.x"
  }
}
```

## Test Categories

**Unit Tests:**
- Service methods (isolated logic)
- Utility functions
- Component rendering
- Custom hooks

**Integration Tests:**
- Controller + Service interaction
- Server actions
- API client functions

**E2E Tests:**
- Authentication flow
- Transaction CRUD
- Payment checkout flow

## Coverage Goals

| Area | Target |
|------|--------|
| Services | 80% |
| Controllers | 70% |
| Components | 60% |
| Utilities | 90% |

## Priority Test Areas

1. **Authentication** - Critical security path
2. **Transactions** - Core business logic
3. **Payments** - Financial operations
4. **AI Service** - Complex function calling

---

*Testing analysis: 2026-03-24*
