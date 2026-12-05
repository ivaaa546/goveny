import type { Prisma } from '@prisma/client'
import { db, type Db, type Transaction } from '../../lib/database'
import { OrderStatus } from '../../types/domain'

export function findSettings(tx: Transaction) {
  return tx.setting.findFirst()
}

export function findProductsWithVariants(tx: Transaction, ids: string[]) {
  return tx.product.findMany({ where: { id: { in: ids } }, include: { variants: true } })
}

export function callOrderNumberFunction(client: Db) {
  return client.$queryRaw<Array<{ num: string }>>`SELECT generate_next_order_number() as num;`
}

export function nextOrderSequenceValue(client: Db) {
  return client.$queryRaw<Array<{ val: bigint | number }>>`SELECT nextval('order_number_seq') as val;`
}

export function countOrders(client: Db) {
  return client.order.count()
}

export function findByNumber(client: Db, orderNumber: string) {
  return client.order.findUnique({ where: { orderNumber } })
}

export function createWithItems(tx: Transaction, data: Prisma.OrderUncheckedCreateInput) {
  return tx.order.create({ data, include: { items: true } })
}

export function list(status?: OrderStatus) {
  return db.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
}

export function findWithItems(id: string, client: Db = db) {
  return client.order.findUnique({ where: { id }, include: { items: true } })
}

export function findById(tx: Transaction, id: string) {
  return tx.order.findUnique({ where: { id } })
}

export function findByIdOrThrow(tx: Transaction, id: string) {
  return tx.order.findUniqueOrThrow({ where: { id } })
}

export function findWithReturnsOrThrow(tx: Transaction, id: string) {
  return tx.order.findUniqueOrThrow({ where: { id }, include: { items: true, returnItems: true } })
}

export function update(tx: Transaction, id: string, data: Prisma.OrderUncheckedUpdateInput) {
  return tx.order.update({ where: { id }, data, include: { items: true } })
}
