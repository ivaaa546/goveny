# OWASP basics

Objective: cover items 2 to 7 of the OWASP Top 10 review. The user makes the commits.
Branch: `feat/owasp-basico` · Delivery: ask-on-risk · Runner: `pnpm --filter back-ecommerce test` (baseline 181/181)

## Specs

- S1 (item 2): "Login sin límite de intentos" → rate limit.
- S2 (item 3): "`POST /api/orders` es público y sin límite" → rate limit.
- S3 (item 4): `metaPixelId` inside an inline `<script>` → "Aceptar solo dígitos".
- S4 (item 5): the seed uses a default password → "Fallar si no está definida" (`ADMIN_PASSWORD`).
- S5 (item 6): "Helmet, cabeceras en Next y CORS restringido".
- S6 (item 7): banner and quick link URLs → "Permitir solo `https://` y rutas internas".
- Assumptions: limits 10 logins / 15 min and 20 orders / 10 min per IP; `#` stays valid (default quick links); logo URL follows S6.
- Out of scope: Next upgrade, moving the admin token to an httpOnly cookie, full script CSP.

## Tasks

- T1 · S1, S2 · inline · done: RED 2 fail, GREEN · uncommitted
- T2 · S3, S4, S6 · inline · done: RED, GREEN · uncommitted
- T3 · S5 · inline · done: RED 3 fail, GREEN · uncommitted
- T4 · S1, S5, S6 · inline · done: review follow-ups (startup warnings, request-level rejection tests, deterministic env, positioned errors) · uncommitted

## Log

- L1: "que  mi app cumpla lo basico de owasp"; after the review: "Sí, arrancá con 2 al 7".
- Evidence: 195/195 backend tests, typecheck, build, server smoke check, frontend build. Risk: item 2 (security).
- Finding: Fastify 5.12 trusts no proxy for a numeric trustProxy, so `TRUST_PROXY` is an IP/CIDR list.
- Concurrent work not part of this feature is in the tree (frontend style files and `tests/style-consistency.test.mjs`); T-034 frontend test already fails on HEAD.
- Independent verifier: S1-S6 met, no blockers; its probes added as tests. Native review pending: concurrent changes share the working tree, so run it on the committed range.
- L2: after the native review of eacdaae (approved): "Sí, corregí 1 al 4".
