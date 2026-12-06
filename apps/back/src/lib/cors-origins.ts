const LOCAL_STORE = ['http://localhost:3000', 'http://127.0.0.1:3000']

// CORS_ORIGIN: orígenes de la tienda separados por comas. Sin ella solo entra la tienda local.
export function allowedOrigins(value = process.env.CORS_ORIGIN): string[] {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  return origins.length > 0 ? origins : LOCAL_STORE
}
