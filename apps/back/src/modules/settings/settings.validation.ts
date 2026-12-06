import { AppError } from '../../lib/errors'

// El ID termina dentro de un <script> de la tienda: solo se admiten dígitos.
export function validateMetaPixelId(value: unknown): string {
  const id = String(value || '').trim()
  if (id && !/^\d{1,20}$/.test(id)) {
    throw AppError.badRequest('El ID de Meta Pixel solo admite dígitos')
  }
  return id
}

const invalidUrl = () => AppError.badRequest('La URL debe empezar con https:// o ser una ruta interna')

// Admite https, rutas internas, "#" y vacío.
export function validateUrl(value: unknown): string {
  if (typeof value !== 'string') throw invalidUrl()
  const url = value.trim()
  // El navegador ignora tabuladores y trata "\" como "/": "/\evil.com" saldría del sitio.
  if (/[\u0000-\u001f\u007f\\]/.test(url)) throw invalidUrl()
  if (url === '' || url === '#' || /^\/(?!\/)/.test(url)) return url
  if (/^https:\/\/[^/]/i.test(url) && URL.canParse(url)) return url
  throw invalidUrl()
}

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw AppError.badRequest('Datos de entrada inválidos')
  }
  return value as Record<string, unknown>
}

function asList(value: unknown, message: string): Record<string, unknown>[] {
  if (!value) return []
  if (!Array.isArray(value)) throw AppError.badRequest(message)
  return value.map(asObject)
}

// Antepone la posición al mensaje para saber qué elemento corregir.
function atPosition<T>(label: string, index: number, validate: () => T): T {
  try {
    return validate()
  } catch (err) {
    if (!(err instanceof AppError)) throw err
    throw AppError.badRequest(`${label} ${index + 1}: ${err.message}`)
  }
}

export function validateQuickLinks(value: unknown) {
  return asList(value, 'El formato de enlaces rápidos debe ser una lista').map((link, index) =>
    atPosition('Enlace rápido', index, () => ({ ...link, url: validateUrl(link.url) })),
  )
}

function requiredImage(value: unknown): string {
  const url = validateUrl(value)
  if (url === '' || url === '#') throw AppError.badRequest('Falta la imagen')
  return url
}

const optionalUrl = (value: unknown) => (value ? validateUrl(value) : undefined)

export function validateBanners(value: unknown) {
  return asList(value, 'El formato de banners debe ser una lista').map((banner, index) =>
    atPosition('Banner', index, () => ({
      ...banner,
      imageUrl: requiredImage(banner.imageUrl),
      text: banner.text as string | undefined,
      linkUrl: optionalUrl(banner.linkUrl),
    })),
  )
}

// El banner anterior actualiza solo lo que recibe.
export function validateBanner(body: unknown) {
  const banner = { ...asObject(body) } as { imageUrl?: string; text?: string; linkUrl?: string }
  if (banner.imageUrl) banner.imageUrl = validateUrl(banner.imageUrl)
  if (banner.linkUrl) banner.linkUrl = validateUrl(banner.linkUrl)
  return banner
}
