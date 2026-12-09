import * as repository from './auth.repository'
import jwt from 'jsonwebtoken'
import { AppError } from '../../lib/errors'
import { hashPassword, verifyPassword } from '../../lib/password'

export async function login(email: string, password: string) {
  const admin = await repository.findAdminByEmail(email)

  if (!admin) {
    throw AppError.unauthorized('Credenciales inválidas')
  }

  const { valido, necesitaRehash } = await verifyPassword(password, admin.passwordHash)

  if (!valido) {
    throw AppError.unauthorized('Credenciales inválidas')
  }

  // Migración transparente: los hashes bcrypt pasan a argon2 al iniciar sesión.
  if (necesitaRehash) {
    await repository.updateAdminPasswordHash(admin.id, await hashPassword(password))
  }

  const secret = process.env.JWT_SECRET!
  const token = jwt.sign({ id: admin.id, email: admin.email }, secret, { expiresIn: '7d' })

  return { token, admin: { id: admin.id, email: admin.email } }
}
