import type { FastifyInstance } from 'fastify'
import * as ctrl from './orders.controller'
import { protectAdminRoutes } from '../../plugins/auth'
import type { RateLimits } from '../../plugins/rate-limit'

export async function ordersRoutes(app: FastifyInstance, { rateLimit }: { rateLimit: RateLimits['orders'] }) {
  app.post('/', { config: { rateLimit } }, ctrl.createOrder)
}

export async function ordersAdminRoutes(app: FastifyInstance) {
  protectAdminRoutes(app)

  app.get('/', ctrl.listAll)
  app.get('/:id', ctrl.getById)
  app.patch('/:id/status', ctrl.advanceStatus)
  app.post('/:id/cancel', ctrl.cancelOrder)
  app.post('/:id/return', ctrl.returnOrder)
  app.post('/:id/returning', ctrl.markReturning)
}
