import type { Prisma } from '@prisma/client'
import { db } from '../../lib/database'

const ORDER = [{ position: 'asc' as const }, { title: 'asc' as const }]

export function listFooter() {
  return db.infoPage.findMany({
    where: { published: true, showInFooter: true },
    orderBy: ORDER,
    select: { title: true, slug: true },
  })
}

export function findPublishedBySlug(slug: string) {
  return db.infoPage.findFirst({ where: { slug, published: true } })
}

export function listAll() {
  return db.infoPage.findMany({ orderBy: ORDER })
}

export function findById(id: string) {
  return db.infoPage.findUnique({ where: { id } })
}

export function findBySlug(slug: string) {
  return db.infoPage.findUnique({ where: { slug } })
}

export function create(data: Prisma.InfoPageCreateInput) {
  return db.infoPage.create({ data })
}

export function update(id: string, data: Prisma.InfoPageUpdateInput) {
  return db.infoPage.update({ where: { id }, data })
}

export function remove(id: string) {
  return db.infoPage.delete({ where: { id } })
}
