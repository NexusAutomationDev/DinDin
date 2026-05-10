# Coding Conventions

**Analysis Date:** 2026-03-24

## Naming Patterns

**Files:**
- Backend services: `*.service.ts`
- Backend controllers: `*.controller.ts`
- Backend DTOs: `*.dto.ts` in `/dto`
- Backend modules: `*.module.ts`
- Frontend components: `PascalCase.tsx`
- Frontend services: `*.service.ts`
- Frontend actions: `*.ts` in `/app/actions`
- Utilities: `*.ts` in `/lib`

**Functions:**
- camelCase for all functions
- Private methods: `private buildUserResponse()`
- Async labeled: `async create()`
- CRUD patterns: `findAll()`, `findById()`, `create()`, `update()`, `delete()`

**Variables:**
- camelCase for variables
- Boolean prefix: `isExpense`, `hasCompletedOnboarding`, `isLoading`
- Environment: SCREAMING_SNAKE_CASE

**Types:**
- Interface: PascalCase without `I` prefix (e.g., `Transaction`, `User`)
- DTO naming: `Create{Entity}Dto`, `Update{Entity}Dto`
- Props: `{ComponentName}Props`

## Code Style

**Formatting:**
- ESLint configured via `eslint.config.mjs`
- Run: `pnpm lint`

**Linting Rules:**
- TypeScript-ESLint recommended
- Unused variables: `warn` with `^_` pattern
- `@typescript-eslint/no-explicit-any`: `warn`
- `no-console`: `warn`
- Strict TypeScript: `"strict": true`

**Language Features:**
- Async/await preferred
- Proper error handling with try-catch
- Optional chaining: `user?.email`

## Import Organization

**Order:**
1. External libraries (`@nestjs/common`)
2. Internal modules (`../prisma`)
3. Shared package (`@dindin/shared`)
4. Relative imports (`./transactions.service`)
5. Type imports: `import type { ... }`

**Path Aliases:**
- `@/` → `src/` in frontend
- `@dindin/shared` for shared types

## Error Handling

**Backend:**
- NestJS exceptions: `NotFoundException`, `BadRequestException`
- Validation via `class-validator`
- Fire-and-forget with `.catch()` logging

**Frontend:**
- Custom `ApiError` class
- 401 triggers token refresh
- Toast notifications via `sonner`

**Logging:**
- Backend: NestJS `Logger`
- Frontend: Custom logger (dev-only)

## Comments

**When to Comment:**
- JSDoc for public methods
- Inline for non-obvious logic
- Section organization: `// ─── Section ────`

**JSDoc Example:**
```typescript
/**
 * Logger utility que só exibe logs em desenvolvimento.
 * @example
 * logger.log("Debug info:", data);
 */
```

## Function Design

**Size:**
- Service methods: 15-40 lines
- Controller methods: <20 lines
- Component render: <100 lines

**Parameters:**
- `userId: string` first parameter
- DTOs as single parameter
- No positional booleans

**Return Values:**
- Services return typed responses
- Null for not-found cases
- Success pattern: `{ success: true, data? }`

## Module Design

**Exports:**
- Backend: service and controller
- Frontend services: object with methods
- Utilities: named functions
- Components: function export

**Barrel Files:**
- `index.ts` re-exports for cleaner imports

## API Response Format

**Controllers:**
- Return domain objects directly
- Pagination: `{ data, total, page, totalPages }`

**Frontend Services:**
- Typed Promise returns
- Errors as `ApiError`

## Async Operations

**Backend:**
- `Promise.all()` for parallel
- Fire-and-forget with `.catch()`

**Frontend:**
- useEffect for side effects
- Loading states via useState

---

*Convention analysis: 2026-03-24*
