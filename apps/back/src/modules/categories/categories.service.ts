import * as repository from './categories.repository'
import { EntityStatus } from '../../types/domain'
import { AppError } from '../../lib/errors'

// Público — T-019
export async function listActive() {
  return repository.listActiveTree()
}

// Admin — T-020
export async function listAll() {
  return repository.listAll()
}

export async function create(data: {
  name: string
  slug?: string
  description?: string
  imageUrl?: string | null
  parentId?: string | null
}) {
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  return repository.create({ ...data, slug })
}

export async function update(
  id: string,
  data: { name?: string; slug?: string; description?: string; imageUrl?: string | null; parentId?: string | null }
) {
  const existing = await repository.findById(id)
  if (!existing) {
    throw AppError.notFound('Categoría no encontrada')
  }
  return repository.update(id, data)
}

export async function toggleStatus(id: string) {
  const category = await repository.findById(id)
  if (!category) {
    throw AppError.notFound('Categoría no encontrada')
  }
  const newStatus = category.status === EntityStatus.ACTIVE ? EntityStatus.INACTIVE : EntityStatus.ACTIVE
  return repository.update(id, { status: newStatus })
}

export async function remove(id: string) {
  const existing = await repository.findById(id)
  if (!existing) {
    throw AppError.notFound('Categoría no encontrada')
  }
  // RN-007: no eliminar si tiene productos activos
  const activeProducts = await repository.countActiveProducts(id)
  if (activeProducts > 0) {
    throw AppError.badRequest('No se puede eliminar una categoría con productos activos')
  }
  return repository.remove(id)
}
