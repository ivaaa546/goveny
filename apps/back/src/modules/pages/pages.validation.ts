import { AppError } from '../../lib/errors'
import { slugify } from '../../lib/slug'

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const MAX_TITLE = 120
const MAX_SLUG = 80
const MAX_CONTENT = 50_000

export interface PageInput {
  title: string
  slug: string
  content: string
  published: boolean
  showInFooter: boolean
  position: number
}

/** Valida el cuerpo del admin; si no llega slug, se genera desde el título. */
export function validatePageInput(body: unknown): PageInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw AppError.badRequest('Datos de entrada inválidos')
  }
  const raw = body as Record<string, unknown>

  const title = String(raw.title ?? '').trim()
  if (!title) throw AppError.badRequest('El título es requerido')
  if (title.length > MAX_TITLE) throw AppError.badRequest(`El título no puede superar los ${MAX_TITLE} caracteres`)

  const slug = String(raw.slug ?? '').trim() || slugify(title)
  if (!slug || slug.length > MAX_SLUG || !SLUG_PATTERN.test(slug)) {
    throw AppError.badRequest('La URL solo puede tener minúsculas, números y guiones')
  }

  const content = String(raw.content ?? '').trim()
  if (content.length > MAX_CONTENT) {
    throw AppError.badRequest(`El contenido no puede superar los ${MAX_CONTENT} caracteres`)
  }

  const position = raw.position === undefined || raw.position === '' ? 0 : Number(raw.position)
  if (!Number.isInteger(position) || position < 0 || position > 9999) {
    throw AppError.badRequest('La posición debe ser un número entero entre 0 y 9999')
  }

  return {
    title,
    slug,
    content,
    published: raw.published === undefined ? true : Boolean(raw.published),
    showInFooter: raw.showInFooter === undefined ? true : Boolean(raw.showInFooter),
    position,
  }
}
