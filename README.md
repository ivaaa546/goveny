# e-commerce

MVP de tienda en línea: los clientes navegan el catálogo, agregan productos
al carrito y compran **sin crear una cuenta**, con **pago contra entrega** (precios en
quetzales, GTQ). Un panel de administración gestiona productos, categorías, inventario,
pedidos y la configuración de la tienda.

Es un workspace de pnpm que contiene la API, la aplicación web y los tipos del contrato de
la API que ambas comparten.

## Inicio rápido

Requisitos: **Node.js 22**, **pnpm 11** y **PostgreSQL** (el usuario de
`DATABASE_URL_MIGRATIONS` debe poder crear la extensión `pg_trgm`).

1. Instala las dependencias desde la raíz del repositorio:

   ```bash
   pnpm install
   ```

2. Crea `apps/back/.env` y `apps/front/.env.local` a partir de sus archivos `.env.example`
   (las variables están en [Variables de entorno](#variables-de-entorno)).

3. [Crea los roles de la base de datos](#roles-de-la-base-de-datos).

4. Crea el esquema de la base de datos, genera el cliente de Prisma y carga los datos de
   ejemplo:

   ```bash
   pnpm --filter back-ecommerce db:migrate
   ```

   ```bash
   pnpm --filter back-ecommerce seed
   ```

5. Inicia la API y la aplicación web, cada una en su propia terminal:

   ```bash
   pnpm dev:back
   ```

   ```bash
   pnpm dev:front
   ```

6. Abre la tienda en <http://localhost:3000> y el panel de administración en
   <http://localhost:3000/admin>. La API responde en <http://localhost:3001/api>.

El seed crea la única cuenta de administrador con `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
`ADMIN_PASSWORD` es obligatoria para crearla: si falta, el seed se detiene. `ADMIN_EMAIL`
tiene un valor por defecto de desarrollo. El seed no cambia la contraseña de una cuenta que
ya existe.

## Roles de la base de datos

La API se conecta con un usuario que no puede modificar el esquema:

| Rol | Lo usa | Puede |
| --- | --- | --- |
| `goveny_admin` | Migraciones y pruebas | Crear, modificar y borrar tablas |
| `goveny_app` | API y seed | Leer, insertar, actualizar y borrar datos |

`apps/back/prisma/setup-roles.sql` crea ambos roles sin contraseña. Ejecútalo como
superusuario sobre una base vacía, antes de la primera migración:

```bash
psql -U <superusuario> -d <base> -f apps/back/prisma/setup-roles.sql
```

Define las contraseñas con `\password goveny_admin` y `\password goveny_app` dentro de
`psql`. Vuelve a ejecutar el script después de la primera migración para quitarle a
`goveny_app` el acceso al historial de migraciones.

## Estructura del repositorio

| Ruta | Paquete | Qué es |
| --- | --- | --- |
| `apps/back` | `back-ecommerce` | API REST: Fastify 5, Prisma 5, PostgreSQL |
| `apps/front` | `front-ecommerce` | Tienda y panel de administración: Next.js 14 (App Router), Tailwind, Zustand |
| `packages/shared` | `@ecommerce/shared` | Tipos del contrato de la API usados por ambas apps (solo tipos) |
| `docs` | — | Plan de desarrollo y alcance del MVP (`docs/plan-desarrollo.md`) |

## Tecnologías

| Área | Tecnología |
| --- | --- |
| API | Node.js, Fastify 5, TypeScript |
| Base de datos | PostgreSQL con Prisma 5 (`pg_trgm` para búsqueda aproximada de productos) |
| Autenticación | JWT para el administrador, contraseñas cifradas con bcrypt |
| Imágenes | `@fastify/multipart` para la subida, almacenamiento en Cloudinary |
| Web | Next.js 14, React 18, Tailwind CSS 3, Zustand (carrito persistente) |
| Pruebas | Test runner de Node.js (`node --test`, a través de `tsx` en la API) |

## Comandos

Ejecútalos desde la raíz del repositorio.

| Comando | Qué hace |
| --- | --- |
| `pnpm dev:back` | API en modo watch en el puerto 3001 |
| `pnpm dev:front` | Servidor de desarrollo de Next.js en el puerto 3000 |
| `pnpm build` | Compila todos los paquetes |
| `pnpm typecheck` | Verifica los tipos de cada paquete que lo define |
| `pnpm test` | Ejecuta todas las suites de pruebas |
| `pnpm --filter back-ecommerce db:migrate` | Crea y aplica migraciones de Prisma (desarrollo) |
| `pnpm --filter back-ecommerce db:generate` | Regenera el cliente de Prisma |
| `pnpm --filter back-ecommerce seed` | Carga los datos de ejemplo y la cuenta de administrador |

Para cualquier otro script de una app, usa `pnpm --filter <paquete> <script>`.

## Variables de entorno

Cada app tiene su propio archivo. Nunca los subas al repositorio.

### `apps/back/.env`

El servidor y el seed también leen `apps/back/.env.local`, que tiene prioridad sobre `.env`;
las variables del shell ganan sobre ambos. Los comandos de Prisma y
`scripts/setup-test-db.ts` solo leen `.env`, así que si defines las URL de la base en
`.env.local` pueden apuntar a otra base.

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Conexión de la aplicación (`goveny_app`) |
| `DATABASE_URL_MIGRATIONS` | Migraciones y pruebas | Conexión del dueño del esquema (`goveny_admin`) |
| `JWT_SECRET` | Sí | Firma los tokens de sesión del administrador |
| `CLOUDINARY_CLOUD_NAME` | Sí | Cuenta de Cloudinary para las imágenes de productos |
| `CLOUDINARY_API_KEY` | Sí | Credenciales de Cloudinary |
| `CLOUDINARY_API_SECRET` | Sí | Credenciales de Cloudinary |
| `PORT` | No | Puerto de la API; por defecto `3001` |
| `CORS_ORIGIN` | En producción | Orígenes de la tienda separados por comas; por defecto solo `http://localhost:3000` |
| `TRUST_PROXY` | Detrás de un proxy | IP o rangos CIDR de los proxies propios, separados por comas; sin ella el límite de solicitudes ve la IP del proxy |
| `ADMIN_EMAIL` | Solo seed | Correo de la cuenta de administrador que crea el seed |
| `ADMIN_PASSWORD` | Solo seed | Contraseña de esa cuenta; obligatoria para crearla |

### `apps/front/.env.local`

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | URL base de la API; por defecto `http://localhost:3001/api` |
| `NEXT_PUBLIC_META_PIXEL_ID` | No | ID de Meta Pixel de respaldo, usado si no hay uno configurado en el panel de administración |

## Resumen de la API

Las rutas públicas sirven a la tienda; las rutas `/api/admin/*` requieren el JWT del
administrador.

| Ruta base | Acceso | Cubre |
| --- | --- | --- |
| `/api/auth` | Pública | Inicio de sesión del administrador |
| `/api/categories` | Pública | Árbol de categorías |
| `/api/products` | Pública | Catálogo, búsqueda, detalle de producto |
| `/api/orders` | Pública | Creación del pedido en el checkout |
| `/api/settings` | Pública | Nombre de la tienda, logo, banners, envío, pie de página, Meta Pixel |
| `/api/admin/categories` | Admin | Gestión de categorías |
| `/api/admin/products` | Admin | Productos y variantes |
| `/api/admin/orders` | Admin | Listado de pedidos, cambios de estado, cancelaciones, devoluciones |
| `/api/admin/inventory` | Admin | Stock por SKU, ajustes, movimientos |
| `/api/admin/settings` | Admin | Configuración de la tienda y campañas |
| `/api/admin/uploads` | Admin | Subida de imágenes a Cloudinary |

## Arquitectura de la API

Cada módulo de `apps/back/src/modules` se divide en tres capas: `routes` y `controller` (HTTP),
`service` (reglas de negocio) y `repository` (consultas de Prisma). Los servicios no usan Prisma
directamente; `src/architecture.test.ts` lo comprueba.

## Contrato compartido

Los tipos de la API de pedidos (`OrderStatus`, `AuthoritativeOrderResponse` y relacionados)
viven en `packages/shared/src/orders.ts`, para que la API y la aplicación web no se
desincronicen sin que nadie lo note.

- La API los reexporta desde `apps/back/src/types/orders.contract.ts`, que además rompe la
  compilación si el enum `OrderStatus` de la API y el tipo compartido dejan de tener los
  mismos estados.
- La aplicación web los reexporta desde `apps/front/src/types/index.ts`.
- Impórtalos con `import type`: el paquete no tiene código en tiempo de ejecución.

Para cambiar el contrato, edita `packages/shared`, ejecuta `pnpm typecheck` y corrige cada
lugar que reporte en ambas apps.

## Pruebas

```bash
pnpm test
```

Las pruebas de integración de la API usan un esquema aparte, `test_isolated`, dentro de la
base de datos de `DATABASE_URL_MIGRATIONS`, y lo reinician antes de ejecutarse: nunca tocan el esquema
`public`, pero necesitan que esa base de datos esté disponible.

`apps/back/src/http-contract.test.ts` fija los códigos y el formato de las respuestas de la API:
si un cambio lo rompe, revisa primero si la aplicación web depende de ese comportamiento.

## Notas de despliegue

- **Aplicación web**: despliega `apps/front` (en Vercel, configura `apps/front` como
  directorio raíz del proyecto) y apunta `NEXT_PUBLIC_API_URL` a la API desplegada.
- **API**: instala desde la raíz del repositorio, compila con
  `pnpm --filter back-ecommerce build` e iníciala con `pnpm --filter back-ecommerce start`.
  La CLI `prisma` es una dependencia de desarrollo: genera el cliente
  (`pnpm --filter back-ecommerce db:generate`) antes de descartar esas dependencias.
- **Base de datos**: aplica las migraciones con `prisma migrate deploy`, no con
  `migrate dev`.

## Problemas conocidos

- Subir una imagen de más de 5 MB responde 500 en lugar de un error de validación.
