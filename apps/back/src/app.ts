import './lib/env'
import Fastify, { type FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import { allowedOrigins } from './lib/cors-origins'
import { errorHandler, frameworkErrorHandler } from './plugins/error-handler'
import { registerBodyParsers } from './plugins/body-parser'
import { defaultRateLimits, registerRateLimit, trustedProxies, type RateLimits } from './plugins/rate-limit'
import { authRoutes } from './modules/auth/auth.routes'
import { categoriesRoutes, categoriesAdminRoutes } from './modules/categories/categories.routes'
import { productsRoutes, productsAdminRoutes } from './modules/products/products.routes'
import { ordersRoutes, ordersAdminRoutes } from './modules/orders/orders.routes'
import { settingsRoutes, settingsAdminRoutes } from './modules/settings/settings.routes'
import { pagesRoutes, pagesAdminRoutes } from './modules/pages/pages.routes'
import { uploadsRoutes } from './modules/uploads/uploads.routes'
import { inventoryAdminRoutes } from './modules/inventory/inventory.routes'

export function buildApp({ rateLimits = defaultRateLimits }: { rateLimits?: RateLimits } = {}): FastifyInstance {
  const app = Fastify({
    bodyLimit: 100 * 1024,
    trustProxy: trustedProxies(),
    frameworkErrors: frameworkErrorHandler,
    // Los slugs salen de los nombres: un parámetro puede superar el límite de 100 caracteres.
    routerOptions: { ignoreTrailingSlash: true, caseSensitive: false, maxParamLength: 2048 },
  })

  app.setErrorHandler(errorHandler)
  registerBodyParsers(app)
  app.register(helmet)
  app.register(cors, {
    origin: allowedOrigins(),
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    strictPreflight: false,
  })

  registerRateLimit(app)

  app.get('/health', async () => ({ status: 'ok' }))

  // Rutas públicas
  app.register(authRoutes, { prefix: '/api/auth', rateLimit: rateLimits.login })
  app.register(categoriesRoutes, { prefix: '/api/categories' })
  app.register(productsRoutes, { prefix: '/api/products' })
  app.register(ordersRoutes, { prefix: '/api/orders', rateLimit: rateLimits.orders })
  app.register(settingsRoutes, { prefix: '/api/settings' })
  app.register(pagesRoutes, { prefix: '/api/pages' })

  // Rutas admin (protegidas por JWT dentro de cada plugin)
  app.register(categoriesAdminRoutes, { prefix: '/api/admin/categories' })
  app.register(productsAdminRoutes, { prefix: '/api/admin/products' })
  app.register(ordersAdminRoutes, { prefix: '/api/admin/orders' })
  app.register(settingsAdminRoutes, { prefix: '/api/admin/settings' })
  app.register(pagesAdminRoutes, { prefix: '/api/admin/pages' })
  app.register(uploadsRoutes, { prefix: '/api/admin/uploads' })
  app.register(inventoryAdminRoutes, { prefix: '/api/admin/inventory' })

  return app
}
