import jwt from 'jsonwebtoken'
import { AppError } from './errors'

export interface AdminPayload {
  id: string
  email: string
}

const unauthorized = (message: string, reason: string) =>
  new AppError(401, 'UNAUTHORIZED', message, { reason })

// Verifica el encabezado Authorization del administrador sin depender del framework.
export function verifyAdminToken(authHeader: string | undefined): AdminPayload {
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : undefined
  if (!token || token.trim() === '') {
    throw unauthorized('Token de autenticación requerido', 'MISSING_TOKEN')
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw AppError.internal('JWT_SECRET no configurado')
  }

  try {
    return jwt.verify(token, secret) as AdminPayload
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw unauthorized('Token de autenticación expirado', 'TOKEN_EXPIRED')
    }
    throw unauthorized('Token de autenticación inválido', 'INVALID_TOKEN')
  }
}
