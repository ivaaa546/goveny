import type { Prisma } from '@prisma/client'
import { db, type Db, type Transaction } from '../../lib/database'

// Una línea de inventario es una variante o, si no tiene, el producto mismo.
export interface StockLine {
  productId: string
  variantId?: string | null
}

export function findVariantById(client: Db, id: string) {
  return client.productVariant.findUnique({ where: { id }, include: { product: true } })
}

export function findProductById(client: Db, id: string) {
  return client.product.findUnique({ where: { id } })
}

export function findVariantByIdOrSku(client: Db, value: string) {
  return client.productVariant.findFirst({
    where: { OR: [{ id: value }, { sku: value }] },
    include: { product: true },
  })
}

export function findProductByIdOrSku(client: Db, value: string) {
  return client.product.findFirst({ where: { OR: [{ id: value }, { sku: value }] } })
}

export function listProductsWithVariantIds() {
  return db.product.findMany({
    include: { variants: { select: { id: true } } },
    orderBy: { sku: 'asc' },
  })
}

export function listVariantsWithProduct() {
  return db.productVariant.findMany({ include: { product: true }, orderBy: { sku: 'asc' } })
}

export function findMovements(where: Prisma.InventoryMovementWhereInput, skip: number, take: number) {
  return Promise.all([
    db.inventoryMovement.count({ where }),
    db.inventoryMovement.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
  ])
}

/**
 * Movimientos de un artículo: por variante si la tiene, o del producto simple.
 * También incluye los registrados por SKU.
 */
export function findMovementsForTarget(
  target: { variantId: string | null; productId: string; sku: string },
  skip: number,
  take: number
) {
  const where: Prisma.InventoryMovementWhereInput = target.variantId
    ? { OR: [{ variantId: target.variantId }, { sku: target.sku }] }
    : { OR: [{ productId: target.productId, variantId: null }, { sku: target.sku }] }
  return findMovements(where, skip, take)
}

export function createMovement(tx: Transaction, data: Prisma.InventoryMovementUncheckedCreateInput) {
  return tx.inventoryMovement.create({ data })
}

export function setVariantStock(tx: Transaction, id: string, stock: number) {
  return tx.productVariant.update({ where: { id }, data: { stock } })
}

export function setProductStock(tx: Transaction, id: string, stock: number) {
  return tx.product.update({ where: { id }, data: { stock } })
}

export function getStockOrThrow(tx: Transaction, line: StockLine) {
  return line.variantId
    ? tx.productVariant.findUniqueOrThrow({ where: { id: line.variantId } })
    : tx.product.findUniqueOrThrow({ where: { id: line.productId } })
}

// Reserva atómica: no afecta filas si no hay disponible o el artículo está inactivo.
export function reserveStock(tx: Transaction, line: StockLine, quantity: number) {
  return line.variantId
    ? tx.$executeRaw`
        UPDATE "product_variants"
        SET "reservedStock" = "reservedStock" + ${quantity}
        WHERE "id" = ${line.variantId}
          AND ("stock" - "reservedStock") >= ${quantity}
          AND "status" = 'ACTIVE';
      `
    : tx.$executeRaw`
        UPDATE "products"
        SET "reservedStock" = "reservedStock" + ${quantity}
        WHERE "id" = ${line.productId}
          AND ("stock" - "reservedStock") >= ${quantity}
          AND "status" = 'ACTIVE';
      `
}

export function shipStock(tx: Transaction, line: StockLine, quantity: number) {
  return line.variantId
    ? tx.$executeRaw`
        UPDATE "product_variants"
        SET "stock" = "stock" - ${quantity},
            "reservedStock" = "reservedStock" - ${quantity}
        WHERE "id" = ${line.variantId};
      `
    : tx.$executeRaw`
        UPDATE "products"
        SET "stock" = "stock" - ${quantity},
            "reservedStock" = "reservedStock" - ${quantity}
        WHERE "id" = ${line.productId};
      `
}

export function releaseReservation(tx: Transaction, line: StockLine, quantity: number) {
  return line.variantId
    ? tx.$executeRaw`
        UPDATE "product_variants"
        SET "reservedStock" = "reservedStock" - ${quantity}
        WHERE "id" = ${line.variantId} AND "reservedStock" >= ${quantity};
      `
    : tx.$executeRaw`
        UPDATE "products"
        SET "reservedStock" = "reservedStock" - ${quantity}
        WHERE "id" = ${line.productId} AND "reservedStock" >= ${quantity};
      `
}

export function addStock(tx: Transaction, line: StockLine, quantity: number) {
  return line.variantId
    ? tx.$executeRaw`
        UPDATE "product_variants"
        SET "stock" = "stock" + ${quantity}
        WHERE "id" = ${line.variantId};
      `
    : tx.$executeRaw`
        UPDATE "products"
        SET "stock" = "stock" + ${quantity}
        WHERE "id" = ${line.productId};
      `
}

export function findOrderWithItems(tx: Transaction, id: string) {
  return tx.order.findUnique({ where: { id }, include: { items: true } })
}

export function markInventoryReserved(tx: Transaction, orderId: string) {
  return tx.order.update({ where: { id: orderId }, data: { inventoryReserved: true } })
}

export function markInventoryShipped(tx: Transaction, orderId: string) {
  return tx.$executeRaw`
    UPDATE "orders"
    SET "inventoryShipped" = true
    WHERE "id" = ${orderId} AND "inventoryShipped" = false;
  `
}

export function markCancelled(tx: Transaction, orderId: string, reason: string, actor: string) {
  return tx.$executeRaw`
    UPDATE "orders"
    SET "status" = 'CANCELADO',
        "cancelledAt" = NOW(),
        "cancellationReason" = ${reason},
        "cancelledBy" = ${actor},
        "inventoryReleased" = true,
        "stockRestored" = true
    WHERE "id" = ${orderId}
      AND "status" IN ('PENDIENTE', 'CONFIRMADO', 'PREPARANDO')
      AND "inventoryReleased" = false;
  `
}

export function markReturned(tx: Transaction, orderId: string, reason: string, actor: string) {
  return tx.$executeRaw`
    UPDATE "orders"
    SET "status" = 'DEVUELTO',
        "returnedAt" = NOW(),
        "returnReason" = ${reason},
        "returnedBy" = ${actor},
        "stockRestored" = true
    WHERE "id" = ${orderId}
      AND "status" IN ('ENTREGADO', 'RETORNANDO')
      AND "stockRestored" = false;
  `
}

export function createReturnItem(tx: Transaction, data: Prisma.ReturnItemUncheckedCreateInput) {
  return tx.returnItem.create({ data })
}
