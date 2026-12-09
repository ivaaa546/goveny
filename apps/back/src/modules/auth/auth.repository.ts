import { db } from '../../lib/database'

export function findAdminByEmail(email: string) {
  return db.admin.findUnique({ where: { email } })
}

export function updateAdminPasswordHash(id: string, passwordHash: string) {
  return db.admin.update({ where: { id }, data: { passwordHash } })
}
