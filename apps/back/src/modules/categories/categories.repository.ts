import type { Prisma } from '@prisma/client'
import { db } from '../../lib/database'
import { EntityStatus } from '../../types/domain'

export function listActiveTree() {
  return db.category.findMany({
    where: { status: EntityStatus.ACTIVE, parentId: null },
    orderBy: { name: 'asc' },
    include: {
      subCategories: {
        where: { status: EntityStatus.ACTIVE },
        orderBy: { name: 'asc' },
        include: {
          subCategories: {
            where: { status: EntityStatus.ACTIVE },
            orderBy: { name: 'asc' },
          }
        }
      }
    }
  })
}

export function listAll() {
  return db.category.findMany({
    orderBy: { createdAt: 'desc' },
    include: { parent: true, subCategories: true }
  })
}

export function findById(id: string) {
  return db.category.findUnique({ where: { id } })
}

export function create(data: Prisma.CategoryUncheckedCreateInput) {
  return db.category.create({ data })
}

export function update(id: string, data: Prisma.CategoryUncheckedUpdateInput) {
  return db.category.update({ where: { id }, data })
}

export function remove(id: string) {
  return db.category.delete({ where: { id } })
}

export function countActiveProducts(categoryId: string) {
  return db.product.count({
    where: { categoryId, status: EntityStatus.ACTIVE },
  })
}
