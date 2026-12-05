import { Request, Response, NextFunction } from 'express'
import { verifyAdminToken, type AdminPayload } from '../lib/auth-token'

// Extiende Request para incluir el admin autenticado
declare global {
  namespace Express {
    interface Request {
      admin?: AdminPayload
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  try {
    req.admin = verifyAdminToken(req.headers.authorization)
    next()
  } catch (err) {
    next(err)
  }
}
