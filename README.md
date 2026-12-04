# e-commerce

Monorepo for the e-commerce MVP (cash on delivery, Guatemala), managed with pnpm workspaces.

| Path | Package | What it is |
| --- | --- | --- |
| `apps/back` | `back-ecommerce` | REST API: Express 5, Prisma, PostgreSQL |
| `apps/front` | `front-ecommerce` | Store and admin panel: Next.js 14, Tailwind, Zustand |
| `packages/shared` | `@ecommerce/shared` | API contract types used by both apps (types only) |
| `docs` | — | Development plan |

## Setup

```bash
pnpm install
pnpm --filter back-ecommerce db:generate
```

Environment files stay per app: `apps/back/.env` and `apps/front/.env.local` (see each `.env.example`).

## Commands

| Command | Runs |
| --- | --- |
| `pnpm dev:back` | API in watch mode |
| `pnpm dev:front` | Next.js dev server |
| `pnpm build` | Build every package |
| `pnpm typecheck` | Typecheck every package that defines it |
| `pnpm test` | Every test suite |

## Shared contract

Order API types live in `packages/shared/src/orders.ts`. The backend re-exports them from
`apps/back/src/types/orders.contract.ts`, which also fails the build if the backend
`OrderStatus` enum and the shared `OrderStatus` type stop listing the same statuses.
Import them with `import type` only: the package has no runtime code.
