# Technical Concerns

**Analysis Date:** 2026-03-24

## Critical Issues

### Security

**Webhook Validation Bypass:**
- Location: `apps/api/src/payments/payments.controller.ts`
- Issue: Webhook signature validation is optional when `MERCADOPAGO_WEBHOOK_SECRET` is not set
- Risk: Payment notifications could be spoofed
- Recommendation: Make webhook secret required in production

**Sensitive Data Logging:**
- Location: Multiple services
- Issue: `console.log` statements may expose sensitive user data in logs
- Risk: PII exposure in production logs
- Recommendation: Remove all console.log, use structured Logger with data sanitization

### Data Integrity

**AI Service Complexity:**
- Location: `apps/api/src/ai/ai.service.ts`
- Issue: 1,771 lines in single service file with 20+ function calling tools
- Risk: Maintenance difficulty, error propagation, testing challenges
- Recommendation: Split into domain-specific AI handlers

## High Priority

### Code Quality

**Type Safety Bypasses:**
- Locations: Payment service, AI service
- Issue: Multiple `as any` casts to bypass TypeScript
- Examples:
  - `response.body as any` in MercadoPago responses
  - Tool result parsing in AI service
- Risk: Runtime errors, unexpected behavior
- Recommendation: Define proper types for external API responses

**Console.log in Production:**
- Location: Throughout codebase
- Count: Multiple instances in services
- Issue: Debug statements left in production code
- Recommendation: Replace with NestJS Logger, remove before deployment

### Database

**Deprecated Schema Fields:**
- Location: `apps/api/prisma/schema.prisma`
- Issue: Fields marked as deprecated but still present
- Risk: Confusion, technical debt accumulation
- Recommendation: Create migration to remove deprecated fields

**N+1 Query Patterns:**
- Location: Summary service, transactions list
- Issue: Sequential database queries in loops
- Risk: Performance degradation with data growth
- Recommendation: Use Prisma includes and batch queries

## Medium Priority

### Architecture

**Missing Caching Layer:**
- Issue: No Redis or distributed cache
- Impact: Repeated database queries for same data
- Recommendation: Add Redis for session storage, summary caching

**In-Memory Aggregation:**
- Location: `apps/api/src/summary/summary.service.ts`
- Issue: Financial calculations done in application layer
- Risk: Memory pressure, inconsistent results
- Recommendation: Move aggregations to database queries

### Testing

**Zero Test Coverage:**
- Issue: No test infrastructure configured
- Risk: Regressions, deployment failures
- Recommendation: Implement Jest for backend, Vitest for frontend

## Low Priority

### Mobile Parity

**Feature Gaps:**
- Issue: Mobile app may lag behind web features
- Impact: Inconsistent user experience
- Recommendation: Maintain feature checklist for both platforms

### Documentation

**API Documentation:**
- Issue: No OpenAPI/Swagger documentation
- Impact: Frontend/mobile development friction
- Recommendation: Add @nestjs/swagger decorators

## Technical Debt Summary

| Category | Count | Severity |
|----------|-------|----------|
| Security Issues | 2 | Critical |
| Type Safety | 5+ | High |
| Console.log | 10+ | High |
| Missing Tests | All | High |
| N+1 Queries | 3+ | Medium |
| Missing Cache | 1 | Medium |

## Recommended Actions

1. **Immediate:** Remove console.log statements, require webhook secrets
2. **Short-term:** Add type definitions for external APIs, implement basic tests
3. **Medium-term:** Refactor AI service, add caching layer
4. **Long-term:** Move aggregations to database, add comprehensive test coverage

---

*Concerns analysis: 2026-03-24*
