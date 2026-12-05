import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { sanitizeError } from '../lib/errors'
import { verifyAdminToken } from '../lib/auth-token'

export function errorHandler(err: Error & Partial<FastifyError>, _request: FastifyRequest, reply: FastifyReply) {
  // Conserva el mensaje que la API devolvía para un body demasiado grande.
  const source = err.code === 'FST_ERR_CTP_BODY_TOO_LARGE'
    ? { statusCode: 413, message: 'request entity too large' }
    : err
  const { statusCode, body } = sanitizeError(source)

  // Log interno para depuración segura del servidor
  // JSON.parse cita parte del body (puede incluir contraseñas): no se registra.
  const detail = err instanceof SyntaxError && statusCode === 400 ? 'JSON mal formado' : source.message
  console.error(`[ERROR] ${statusCode} (${body.code}) - ${detail}`)

  return reply.status(statusCode).send(body)
}

function badUrlError(url: string) {
  const segment = url.split('?')[0].split('/').find((part) => {
    try {
      decodeURIComponent(part)
      return false
    } catch {
      return true
    }
  })
  return Object.assign(new Error(`Failed to decode param '${segment ?? url}'`), { statusCode: 400 })
}

// Errores que Fastify detecta antes de resolver la ruta, como una URL mal codificada.
export function frameworkErrorHandler(err: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  if (err.code !== 'FST_ERR_BAD_URL') return errorHandler(err, request, reply)

  // En rutas admin la autenticación va primero.
  if (/^\/api\/admin([/?]|$)/i.test(request.url)) {
    try {
      verifyAdminToken(request.headers.authorization)
    } catch (authError) {
      return errorHandler(authError as Error, request, reply)
    }
  }

  return errorHandler(badUrlError(request.url), request, reply)
}
