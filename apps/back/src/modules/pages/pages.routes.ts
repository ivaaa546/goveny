import type { FastifyInstance } from 'fastify'
import * as ctrl from './pages.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function pagesRoutes(app: FastifyInstance) {
  app.get('/', ctrl.listFooter)
  app.get('/:slug', ctrl.getPublished)
}

export async function pagesAdminRoutes(app: FastifyInstance) {
  protectAdminRoutes(app)

  app.get('/', ctrl.listAll)
  app.post('/', ctrl.create)
  app.put('/:id', ctrl.update)
  app.delete('/:id', ctrl.remove)
}
