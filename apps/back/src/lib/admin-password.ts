// El seed no inventa contraseñas: una por defecto quedaría activa en cualquier despliegue.
export function requireAdminPassword(env: Record<string, string | undefined> = process.env): string {
  const password = env.ADMIN_PASSWORD
  if (!password?.trim()) {
    throw new Error('Define ADMIN_PASSWORD para crear la cuenta de administrador')
  }
  return password
}
