import type { Prisma } from '@prisma/client'
import { db } from '../../lib/database'
import { EntityStatus } from '../../types/domain'

const publicInclude = {
  category: { select: { id: true, name: true, slug: true } },
  variants: {
    where: { status: EntityStatus.ACTIVE },
    orderBy: { createdAt: 'asc' as const },
  },
}

const allVariants = { orderBy: { createdAt: 'asc' as const } }

export function findCategoryBySlug(slug: string) {
  return db.category.findUnique({ where: { slug } })
}

export function findSubcategories(parentIds: string[]) {
  return db.category.findMany({ where: { parentId: { in: parentIds } } })
}

export function listActive(filters: { ids?: string[]; categoryIds?: string[]; search?: string }) {
  const { ids, categoryIds, search } = filters
  return db.product.findMany({
    where: {
      status: EntityStatus.ACTIVE,
      ...(ids && ids.length > 0 && { id: { in: ids } }),
      ...(categoryIds && { categoryId: { in: categoryIds } }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          // Búsqueda aproximada básica (quita 's' o 'es' finales para atrapar singulares/plurales)
          { name: { contains: search.replace(/s$/i, ''), mode: 'insensitive' } },
          { name: { contains: search.replace(/es$/i, ''), mode: 'insensitive' } }
        ]
      }),
    },
    include: publicInclude,
    orderBy: { createdAt: 'desc' },
  })
}

export function findActiveBySlug(slug: string) {
  return db.product.findFirst({
    where: { slug, status: EntityStatus.ACTIVE },
    include: publicInclude,
  })
}

export function listFeatured() {
  return db.product.findMany({
    where: { status: EntityStatus.ACTIVE, featured: true },
    include: publicInclude,
    orderBy: { createdAt: 'desc' },
  })
}

export function listAll() {
  return db.product.findMany({
    include: { category: { select: { id: true, name: true } }, variants: allVariants },
    orderBy: { createdAt: 'desc' },
  })
}

export function findByIdWithVariants(id: string) {
  return db.product.findUnique({ where: { id }, include: { variants: allVariants } })
}

export function findById(id: string) {
  return db.product.findUnique({ where: { id } })
}

export function findBySku(sku: string) {
  return db.product.findUnique({ where: { sku } })
}

export function create(data: Prisma.ProductUncheckedCreateInput) {
  return db.product.create({ data })
}

export function update(id: string, data: Prisma.ProductUncheckedUpdateInput) {
  return db.product.update({ where: { id }, data })
}

export function remove(id: string) {
  return db.product.delete({ where: { id } })
}

export function listVariants(productId: string) {
  return db.productVariant.findMany({ where: { productId }, ...allVariants })
}

export function findVariantById(id: string) {
  return db.productVariant.findUnique({ where: { id } })
}

export function findVariantBySku(sku: string) {
  return db.productVariant.findUnique({ where: { sku } })
}

export function findOtherVariantBySku(sku: string, excludedId: string) {
  return db.productVariant.findFirst({ where: { sku, id: { not: excludedId } } })
}

export function createVariant(data: Prisma.ProductVariantUncheckedCreateInput) {
  return db.productVariant.create({ data })
}

export function updateVariant(id: string, data: Prisma.ProductVariantUncheckedUpdateInput) {
  return db.productVariant.update({ where: { id }, data })
}

export function removeVariant(id: string) {
  return db.productVariant.delete({ where: { id } })
}

export function countOrderItemsOfVariant(variantId: string) {
  return db.orderItem.count({ where: { variantId } })
}
