import './lib/env'
import Fastify, { type FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import { errorHandler } from './plugins/error-handler'
import { registerBodyParsers } from './plugins/body-parser'

// Fastify replacement for app.ts. Express keeps serving until every module is migrated.
export function buildApp(): FastifyInstance {
  const app = Fastify({
    bodyLimit: 100 * 1024,
    routerOptions: { ignoreTrailingSlash: true, caseSensitive: false },
  })

  app.setErrorHandler(errorHandler)
  registerBodyParsers(app)
  app.register(cors, {
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    strictPreflight: false,
  })

  app.get('/health', async () => ({ status: 'ok' }))

  return app
}
