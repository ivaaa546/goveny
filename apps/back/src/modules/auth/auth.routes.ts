import type { FastifyInstance } from 'fastify'
import * as ctrl from './auth.controller'
import type { RateLimits } from '../../plugins/rate-limit'

export async function authRoutes(app: FastifyInstance, { rateLimit }: { rateLimit: RateLimits['login'] }) {
  app.post('/login', { config: { rateLimit } }, ctrl.login)
}
