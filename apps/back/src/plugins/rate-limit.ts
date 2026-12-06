import rateLimit from '@fastify/rate-limit'
import type { FastifyInstance } from 'fastify'
import { AppError } from '../lib/errors'

export interface RateLimits {
  login: { max: number; timeWindow: number }
  orders: { max: number; timeWindow: number }
}

const MINUTE = 60 * 1000

export const defaultRateLimits: RateLimits = {
  login: { max: 10, timeWindow: 15 * MINUTE },
  orders: { max: 20, timeWindow: 10 * MINUTE },
}

// Solo limita las rutas que lo piden en su configuración. El contador vive en memoria:
// con más de una instancia de la API haría falta un almacén compartido.
export function registerRateLimit(app: FastifyInstance): void {
  app.register(rateLimit, { global: false, errorResponseBuilder: () => AppError.tooManyRequests() })
}

// Detrás de un proxy todas las peticiones llegan con su IP. TRUST_PROXY lista las IP o rangos
// CIDR de los proxies propios, separados por comas; sin ella no se confía en X-Forwarded-For.
export function trustedProxies(value = process.env.TRUST_PROXY): string | false {
  return value?.trim() || false
}
