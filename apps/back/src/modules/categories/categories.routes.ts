import type { FastifyInstance } from 'fastify'
import * as ctrl from './categories.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function categoriesRoutes(app: FastifyInstance) {
  app.get('/', ctrl.listActive)
}

export async function categoriesAdminRoutes(app: FastifyInstance) {
  protectAdminRoutes(app)

  app.get('/', ctrl.listAll)
  app.post('/', ctrl.create)
  app.put('/:id', ctrl.update)
  app.patch('/:id/status', ctrl.toggleStatus)
  app.delete('/:id', ctrl.remove)
}
