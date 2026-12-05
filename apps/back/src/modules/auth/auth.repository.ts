import { db } from '../../lib/database'

export function findAdminByEmail(email: string) {
  return db.admin.findUnique({ where: { email } })
}
