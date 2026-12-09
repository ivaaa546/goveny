# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Tienda en línea en español con panel de administración. Workspace de pnpm (solo `pnpm`, el `preinstall` rechaza npm/yarn): `apps/back` (Fastify 5 + Prisma 5 + PostgreSQL), `apps/front` (Next.js 14 App Router + Tailwind + Zustand) y `packages/shared` (solo tipos del contrato de la API). El `README.md` raíz tiene variables de entorno, roles de BD y notas de despliegue.

## Comandos

Desde la raíz: `pnpm dev:back` (:3001), `pnpm dev:front` (:3000), `pnpm build`, `pnpm typecheck`, `pnpm test`.

- Una prueba de la API: `pnpm --filter back-ecommerce exec tsx --test src/modules/orders/orders.service.test.ts`
- Una prueba del front: `pnpm --filter front-ecommerce exec node --test tests/catalog-conversion.test.mjs`
- Lint del front: `pnpm --filter front-ecommerce lint`
- BD: `pnpm --filter back-ecommerce db:migrate` (dev), `db:generate`, `seed`. En producción `prisma migrate deploy`, nunca `migrate dev`.

## Arquitectura

**API (`apps/back/src`)**: cada módulo en `modules/<recurso>` se divide en `routes` + `controller` (HTTP), `service` (reglas de negocio) y `repository` (Prisma). Los servicios **no pueden** importar Prisma ni usar `prisma.`/`tx.`/`db.`: `architecture.test.ts` lo hace cumplir. Los módulos se comunican por puertos (`*.port.ts`, `orders.ports.ts`) en vez de importarse entre sí. Plugins transversales en `plugins/` (auth JWT, rate-limit, error-handler, body-parser).

**Dos roles de BD**: la app corre con `goveny_app` (sin DDL) vía `DATABASE_URL`; migraciones y pruebas usan `goveny_admin` vía `DATABASE_URL_MIGRATIONS`. Prisma CLI y `scripts/setup-test-db.ts` leen solo `.env`.

**Pruebas de la API**: `tsx --test --test-concurrency=1`. Las de integración usan el esquema aislado `test_isolated` dentro de la BD de `DATABASE_URL_MIGRATIONS` (se reinicia en cada corrida; nunca toca `public`), así que requieren PostgreSQL disponible. `http-contract.test.ts` y `http-parity.test.ts` fijan códigos y formato de respuestas: si fallan, revisa primero si el front depende de ese comportamiento.

**Contrato compartido**: los tipos de pedidos viven en `packages/shared/src/orders.ts` (se importan con `import type`; sin código en runtime). La API los reexporta en `types/orders.contract.ts`, que rompe la compilación si el enum `OrderStatus` de Prisma y el tipo compartido divergen. Para cambiarlo: editar `packages/shared`, correr `pnpm typecheck` y corregir ambas apps.

**Inventario/pedidos**: el stock se maneja por reservas y movimientos (`inventory.reservations.ts`, migraciones `inventory_reservations_and_movements`), con cancelaciones y devoluciones parciales; productos tienen variantes (SKU). Cambios en pedidos o stock deben pasar por el servicio de inventario, no por consultas directas.

**Front (`apps/front/src`)**: rutas de tienda en `app/(store)` y panel en `app/admin` (JWT del administrador). Acceso a la API solo a través de `services/*` (cliente en `services/api.ts`); carrito persistente en `store/useCartStore.ts`; `components/{ui,features,layout,admin,analytics}`; lógica pura testeable en `lib/`. Las pruebas del front son `.mjs` con `node --test` en `apps/front/tests`. Diseño y producto documentados en `apps/front/DESIGN.md` y `PRODUCT.md`.

## Convenciones del proyecto

- Comentarios, mensajes y nombres de pruebas en español.
- Los commits los hace el usuario: no ejecutar `git commit`; entregar el comando con mensaje en español, extenso, formato conventional commits.
- `.claude/` y `.atl/` están ignorados por git; `odd/tasks/` guarda documentos de seguimiento de features.
- Los `test-cloudinary-*.ts` y `seed-subcats.ts` sueltos en `apps/back` son scripts manuales, no parte de la suite.
