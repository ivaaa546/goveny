import type { FastifyRequest } from 'fastify'
import { verifyAdminToken, type AdminPayload } from '../lib/auth-token'

declare module 'fastify' {
  interface FastifyRequest {
    admin?: AdminPayload
  }
}

// Use as a preHandler so body errors are reported before authentication, as in Express.
export async function requireAdmin(request: FastifyRequest): Promise<void> {
  request.admin = verifyAdminToken(request.headers.authorization)
}
