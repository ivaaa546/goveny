import type { FastifyInstance } from 'fastify'
import * as ctrl from './inventory.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function inventoryAdminRoutes(app: FastifyInstance) {
  // Todas las rutas administrativas de inventario requieren autenticación (RNF-003)
  protectAdminRoutes(app)

  app.get('/', ctrl.list)
  app.get('/:inventoryItemId', ctrl.getById)
  app.get('/:inventoryItemId/movements', ctrl.getMovements)
  app.post('/:inventoryItemId/adjustments', ctrl.adjust)
}
