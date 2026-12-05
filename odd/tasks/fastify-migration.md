# Fastify migration

Objective: replace the Express HTTP layer in `apps/back` with Fastify without changing the API contract.
Branch: `feat/fastify-migration` · Delivery: ask-on-risk · Runner: `pnpm --filter back-ecommerce test`

## Specs

- S1: HTTP contract tests for every current endpoint (status and body) pass against Express.
- S2: Fastify base: `/health` answers and errors keep `{ code, message, details }`.
- S3: Routes and controllers migrate in order: `categories`, `settings`, `auth`, `products`, `uploads`, `inventory`, `orders`.
- S4: Keep `MISSING_TOKEN`, `INVALID_TOKEN`, `TOKEN_EXPIRED`; trailing slashes keep working; body limit stays 100 KB.
- S5: Remove Express, `cors`, `multer`; update README; typecheck, build and tests pass.
- S6: Services stop calling Prisma directly (repository layer), module by module.
- Out of scope: Prisma and database schema changes.

## Tasks

- T1 · S1 · contract tests · inline · done: 149/149 tests and typecheck pass · commit "test(back): pin the HTTP contract before the Fastify migration"
- T2 · S2, S4 · Fastify base · inline · done: 160/160 tests, typecheck and build pass · commit "feat(back): add the Fastify base alongside Express"
- T3 · S3, S4 · modules · inline · done: 164/164 tests, typecheck, build and server smoke check pass · commit 3bea931
- T4 · S5 · cleanup and parity fixes · inline · done: 173/173 tests, typecheck and build pass · commit 105afd3
- T5 · S6 · repositories · inline · done: 181/181 tests, typecheck and build pass · commit pending (run by the user)

## Log

- L1 (2026-12-04): "Sí, armá el plan" (migration from Express to Fastify).
- L2 (2026-12-04): "Sí, arrancá la fase 0".
- L3: Test setup drops and recreates schema `test_isolated` on the database configured in `.env`; the target was not verified by the agent.
- L4 (2026-12-04): "Sí, arrancá la fase 1".
- L5: Fastify is built in `src/fastify-app.ts` next to Express so the branch stays green; `server.ts` switches after the modules migrate.
- L6: T2 touches authentication (high risk, item 2); one independent verifier runs at the end of the feature.
- L7: Known quirk pinned by the contract tests: an upload over 5 MB returns 500; fix separately.
- L8 (2026-12-04): "continua con la fase 2, despues de cada fase terminas con un commit en español no lo ejecutaras tu, tu solo me lo daras para que yo copie y pegue"
- L9 (2026-12-04): "veo que hay partes del codigo lo pones en inges, tiene que ser en español" — comments, messages and test titles in Spanish.
- L10: Express app and middlewares removed in T3; `express`, `cors`, `multer` dependencies and the README remain for T4. A successful Cloudinary upload is not covered by tests.
- L11 (2026-12-04): "arranca la fase 3, los comiiit tiene que ser un poco más extensos"
- L12: Independent verifier found no admin auth bypass and blockers B1-B5 (upload connection leak, framework error format, nameless file, error messages, body without Content-Length). Two correction batches applied; the last upload cases are covered by tests in `src/http-parity.test.ts` and were not rechecked by the verifier.
- L13: Accepted differences: message for non-object JSON; bad-URL responses lack the CORS header; no ETag; unmatched admin path in another case returns 404.
- L14 (2026-12-04): "Sí, corregilo" — malformed JSON no longer writes body fragments to the log; part of the pending T4 commit.
- L15 (2026-12-04): "Sí, arrancá la fase 4".
