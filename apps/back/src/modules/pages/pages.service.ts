import * as repository from './pages.repository'
import { AppError } from '../../lib/errors'
import type { PageInput } from './pages.validation'

const NOT_FOUND = 'Página no encontrada'

export function listFooter() {
  return repository.listFooter()
}

export async function getPublished(slug: string) {
  const page = await repository.findPublishedBySlug(slug)
  if (!page) throw AppError.notFound(NOT_FOUND)
  return page
}

export function listAll() {
  return repository.listAll()
}

async function assertSlugAvailable(slug: string, exceptId?: string) {
  const existing = await repository.findBySlug(slug)
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict(`Ya existe una página con la URL "${slug}"`)
  }
}

export async function create(data: PageInput) {
  await assertSlugAvailable(data.slug)
  return repository.create(data)
}

export async function update(id: string, data: PageInput) {
  const existing = await repository.findById(id)
  if (!existing) throw AppError.notFound(NOT_FOUND)
  await assertSlugAvailable(data.slug, id)
  return repository.update(id, data)
}

export async function remove(id: string) {
  const existing = await repository.findById(id)
  if (!existing) throw AppError.notFound(NOT_FOUND)
  await repository.remove(id)
}
