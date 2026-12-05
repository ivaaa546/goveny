import type { FastifyInstance } from 'fastify'
import * as ctrl from './settings.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function settingsRoutes(app: FastifyInstance) {
  app.get('/', ctrl.getSettings)
}

export async function settingsAdminRoutes(app: FastifyInstance) {
  protectAdminRoutes(app)

  app.put('/shipping', ctrl.updateShipping)
  app.put('/store-name', ctrl.updateStoreName)
  app.put('/logo', ctrl.updateLogo)
  app.put('/footer', ctrl.updateFooter)
  app.put('/meta-pixel', ctrl.updateMetaPixel)
  app.put('/quick-links', ctrl.updateQuickLinks)
  app.put('/banner', ctrl.updateBanner) // Legacy
  app.put('/banners', ctrl.updateBannerSlider)
}
