// Sin estas variables la API arranca igual y el fallo solo aparece en producción: se avisa al inicio.
export function configWarnings(env: Record<string, string | undefined> = process.env): string[] {
  const warnings: string[] = []
  if (!env.CORS_ORIGIN?.trim()) {
    warnings.push('CORS_ORIGIN no está definida: el navegador solo permitirá la tienda local')
  }
  if (!env.TRUST_PROXY?.trim()) {
    warnings.push('TRUST_PROXY no está definida: detrás de un proxy, todos los clientes compartirán el límite de solicitudes')
  }
  return warnings
}
