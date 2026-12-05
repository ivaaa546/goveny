import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { sanitizeError } from '../lib/errors'

export function errorHandler(err: FastifyError, _request: FastifyRequest, reply: FastifyReply) {
  const { statusCode, body } = sanitizeError(err)

  // Log interno para depuración segura del servidor
  console.error(`[ERROR] ${statusCode} (${body.code}) - ${err.message}`)

  return reply.status(statusCode).send(body)
}
