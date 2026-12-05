import type { FastifyInstance } from 'fastify'
import multipart from '@fastify/multipart'
import * as ctrl from './uploads.controller'
import { protectAdminRoutes } from '../../plugins/auth'

export async function uploadsRoutes(app: FastifyInstance) {
  // El controlador revisa el límite: si el plugin lanzara el error, interrumpiría la lectura
  // y un archivo descartado podría cambiar la respuesta.
  await app.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5 MB
    throwFileSizeLimit: false,
  })
  protectAdminRoutes(app)

  app.post('/', ctrl.upload)
}
