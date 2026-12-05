import type { FastifyInstance } from 'fastify'
import * as ctrl from './products.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function productsRoutes(app: FastifyInstance) {
  app.get('/', ctrl.listActive)
  app.get('/:slug', ctrl.getBySlug)
}

export async function productsAdminRoutes(app: FastifyInstance) {
  protectAdminRoutes(app)

  app.get('/', ctrl.listAll)
  app.post('/', ctrl.create)
  app.put('/:id', ctrl.update)
  app.patch('/:id/status', ctrl.toggleStatus)
  app.patch('/:id/stock', ctrl.updateStock)
  app.patch('/:id/featured', ctrl.toggleFeatured)
  app.delete('/:id', ctrl.remove)

  // Rutas admin de variantes (T-008, RF-001)
  app.get('/:id/variants', ctrl.listVariants)
  app.post('/:id/variants', ctrl.createVariant)
  app.put('/:id/variants/:variantId', ctrl.updateVariant)
  app.delete('/:id/variants/:variantId', ctrl.deleteVariant)
}
