/**
 * App-facing API types. Import only from here (`@/shared/api/types`).
 *
 * Switch source with one line:
 *   - `./types.manual`  — stricter hand DTOs (default, used by UI/MSW)
 *   - `./types.openapi` — aliases to `generated/schema.ts` from `pnpm api:types`
 *
 * OpenAPI codegen leaves most fields optional; flipping to openapi without
 * null-checks will produce TypeScript errors — that is expected.
 */
export type * from './types.manual'
// export type * from './types.openapi'
