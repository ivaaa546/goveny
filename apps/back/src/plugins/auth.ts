import type { FastifyInstance, FastifyRequest } from 'fastify'
import { verifyAdminToken, type AdminPayload } from '../lib/auth-token'

declare module 'fastify' {
  interface FastifyRequest {
    admin?: AdminPayload
  }
}

// Se usa como preHandler para informar los errores del body antes que los de autenticación.
export async function requireAdmin(request: FastifyRequest): Promise<void> {
  request.admin = verifyAdminToken(request.headers.authorization)
}

// Protege todo el prefijo: sin token, hasta una ruta inexistente responde 401.
export function protectAdminRoutes(app: FastifyInstance): void {
  app.addHook('preHandler', requireAdmin)
  app.setNotFoundHandler({ preHandler: requireAdmin }, (_request, reply) => reply.code(404).send())
}
