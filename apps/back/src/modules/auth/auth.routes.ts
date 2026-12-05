import type { FastifyInstance } from 'fastify'
import * as ctrl from './auth.controller'

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', ctrl.login)
}
