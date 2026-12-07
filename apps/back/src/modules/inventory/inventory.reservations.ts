import { type Transaction } from '../../lib/database'
import * as repository from './inventory.repository'
import { InventoryMovementType } from '@prisma/client'
import { AppError } from '../../lib/errors'

// -------------------------------------------------------------
// COMANDOS INTERNOS TRANSACCIONALES PARA PEDIDOS (DT-004, DT-005)
// -------------------------------------------------------------

export interface OrderItemToReserve {
  productId: string
  variantId?: string | null
  productName: string
  sku?: string | null
  quantity: number
}

export async function reserveOrderInventory(
  tx: Transaction,
  orderId: string,
  orderNumber: string,
  items: OrderItemToReserve[]
): Promise<void> {
  const sorted = [...items].sort((a, b) => {
    const keyA = a.variantId ? `var:${a.variantId}` : `prod:${a.productId}`
    const keyB = b.variantId ? `var:${b.variantId}` : `prod:${b.productId}`
    return keyA.localeCompare(keyB)
  })

  for (const item of sorted) {
    const affectedRows = await repository.reserveStock(tx, item, item.quantity)
    if (affectedRows === 0) {
      throw AppError.stockConflict(
        `Conflicto de inventario concurrente: existencias disponibles insuficientes para "${item.productName}"`
      )
    }

    const updated = await repository.getStockOrThrow(tx, item)

    await repository.createMovement(tx, {
      type: InventoryMovementType.RESERVA_PEDIDO,
      productId: item.productId,
      variantId: item.variantId || null,
      sku: item.sku || updated.sku,
      quantityChange: 0,
      reservedChange: item.quantity,
      stockAfter: updated.stock,
      reservedStockAfter: updated.reservedStock,
      reason: `Reserva por pedido ${orderNumber}`,
      orderId,
    })
  }

  await repository.markInventoryReserved(tx, orderId)
}

export async function shipOrderInventory(
  tx: Transaction,
  orderId: string
): Promise<void> {
  const order = await repository.findOrderWithItems(tx, orderId)
  if (!order) throw AppError.notFound('Pedido no encontrado')

  // DT-006 / Idempotencia: si ya fue despachado o fue creado históricamente antes de la migración
  if (order.inventoryShipped) {
    return
  }

  const affected = await repository.markInventoryShipped(tx, orderId)
  if (affected === 0) return

  // Si el pedido no tenía reserva (ej. histórico o no reservado), no aplicamos segunda salida
  if (!order.inventoryReserved) {
    return
  }

  const sorted = [...order.items].sort((a, b) => {
    const keyA = a.variantId ? `var:${a.variantId}` : `prod:${a.productId}`
    const keyB = b.variantId ? `var:${b.variantId}` : `prod:${b.productId}`
    return keyA.localeCompare(keyB)
  })

  for (const item of sorted) {
    await repository.shipStock(tx, item, item.quantity)

    const updated = await repository.getStockOrThrow(tx, item)

    await repository.createMovement(tx, {
      type: InventoryMovementType.SALIDA_PEDIDO,
      productId: item.productId,
      variantId: item.variantId || null,
      sku: item.sku || updated.sku,
      quantityChange: -item.quantity,
      reservedChange: -item.quantity,
      stockAfter: updated.stock,
      reservedStockAfter: updated.reservedStock,
      reason: `Despacho de pedido ${order.orderNumber}`,
      orderId,
    })
  }
}

export async function releaseOrderInventory(
  tx: Transaction,
  orderId: string,
  reason: string,
  actor: string = 'ADMIN'
): Promise<void> {
  const order = await repository.findOrderWithItems(tx, orderId)
  if (!order) throw AppError.notFound('Pedido no encontrado')

  // Si ya fue liberado o cancelado, rechazar por conflicto concurrente/duplicado
  if (order.inventoryReleased || order.status === 'CANCELADO') {
    throw AppError.conflict('El pedido ya ha sido cancelado previamente')
  }

  const cleanReason = typeof reason === 'string' && reason.trim() ? reason.trim() : 'Cancelación de pedido'
  const cleanActor = typeof actor === 'string' && actor.trim() ? actor.trim() : 'ADMIN'

  const affected = await repository.markCancelled(tx, orderId, cleanReason, cleanActor)
  if (affected === 0) {
    throw AppError.conflict('Conflicto concurrente al cancelar el pedido')
  }

  const sorted = [...order.items].sort((a, b) => {
    const keyA = a.variantId ? `var:${a.variantId}` : `prod:${a.productId}`
    const keyB = b.variantId ? `var:${b.variantId}` : `prod:${b.productId}`
    return keyA.localeCompare(keyB)
  })

  // Caso 1: Nuevo pedido con inventario reservado (y no despachado) -> liberar reserva
  if (order.inventoryReserved && !order.inventoryShipped) {
    for (const item of sorted) {
      await repository.releaseReservation(tx, item, item.quantity)

      const updated = await repository.getStockOrThrow(tx, item)

      await repository.createMovement(tx, {
        type: InventoryMovementType.LIBERACION_PEDIDO,
        productId: item.productId,
        variantId: item.variantId || null,
        sku: item.sku || updated.sku,
        quantityChange: 0,
        reservedChange: -item.quantity,
        stockAfter: updated.stock,
        reservedStockAfter: updated.reservedStock,
        reason: `Cancelación de pedido ${order.orderNumber}: ${cleanReason}`,
        actor: cleanActor,
        orderId,
      })
    }
  } else {
    // Caso 2: Pedido histórico (donde el stock físico ya se había descontado al crearse) -> reponer stock físico
    for (const item of sorted) {
      await repository.addStock(tx, item, item.quantity)

      const updated = await repository.getStockOrThrow(tx, item)

      await repository.createMovement(tx, {
        type: InventoryMovementType.REPOSICION_PEDIDO,
        productId: item.productId,
        variantId: item.variantId || null,
        sku: item.sku || updated.sku,
        quantityChange: item.quantity,
        reservedChange: 0,
        stockAfter: updated.stock,
        reservedStockAfter: updated.reservedStock,
        reason: `Cancelación de pedido histórico ${order.orderNumber}: ${cleanReason}`,
        actor: cleanActor,
        orderId,
      })
    }
  }
}

export async function restoreOrderInventory(
  tx: Transaction,
  orderId: string,
  reason: string,
  actor: string = 'ADMIN',
  returnItems?: Array<{
    orderItemId: string
    quantity: number
    condition: 'APTO_VENTA' | 'DANADO' | 'INSPECCION'
    restocked?: boolean
  }>
): Promise<void> {
  const order = await repository.findOrderWithItems(tx, orderId)
  if (!order) throw AppError.notFound('Pedido no encontrado')

  if (order.status === 'DEVUELTO') {
    throw AppError.conflict('El pedido ya ha sido devuelto previamente')
  }

  const cleanReason = typeof reason === 'string' && reason.trim() ? reason.trim() : 'Devolución de pedido'
  const cleanActor = typeof actor === 'string' && actor.trim() ? actor.trim() : 'ADMIN'

  const requestedItems = returnItems
    ? returnItems
    : order.items.map((item) => ({
        orderItemId: item.id,
        quantity: item.quantity,
        condition: 'APTO_VENTA' as const,
        restocked: true,
      }))
  if (requestedItems.length === 0) {
    throw AppError.badRequest('La devolución debe incluir al menos una línea')
  }
  const orderItemsById = new Map(order.items.map((item) => [item.id, item]))
  const seen = new Set<string>()

  for (const requested of requestedItems) {
    const item = orderItemsById.get(requested.orderItemId)
    if (!item || seen.has(requested.orderItemId)) {
      throw AppError.badRequest('La devolución contiene una línea de pedido inválida o duplicada')
    }
    if (!Number.isInteger(requested.quantity) || requested.quantity <= 0 || requested.quantity > item.quantity) {
      throw AppError.badRequest(`La cantidad devuelta para "${item.productName}" no es válida`)
    }
    if (!['APTO_VENTA', 'DANADO', 'INSPECCION'].includes(requested.condition)) {
      throw AppError.badRequest('La condición del producto devuelto no es válida')
    }
    seen.add(requested.orderItemId)
  }

  const affected = await repository.markReturned(tx, orderId, cleanReason, cleanActor)
  if (affected === 0) {
    throw AppError.conflict('Conflicto concurrente al procesar la devolución del pedido')
  }

  const selectedItems = requestedItems.map((requested) => ({
    requested,
    item: orderItemsById.get(requested.orderItemId)!,
  }))
  const sorted = selectedItems.sort((a, b) => {
    const keyA = a.item.variantId ? `var:${a.item.variantId}` : `prod:${a.item.productId}`
    const keyB = b.item.variantId ? `var:${b.item.variantId}` : `prod:${b.item.productId}`
    return keyA.localeCompare(keyB)
  })

  for (const { item, requested } of sorted) {
    const shouldRestock = requested.condition === 'APTO_VENTA' && requested.restocked !== false
    await repository.createReturnItem(tx, {
      orderId,
      productId: item.productId,
      variantId: item.variantId,
      sku: item.sku || (await repository.getStockOrThrow(tx, item)).sku,
      quantity: requested.quantity,
      condition: requested.condition,
      restocked: shouldRestock,
      reason: cleanReason,
    })
    if (!shouldRestock) continue

    await repository.addStock(tx, item, requested.quantity)

    const updated = await repository.getStockOrThrow(tx, item)

    await repository.createMovement(tx, {
      type: InventoryMovementType.REPOSICION_PEDIDO,
      productId: item.productId,
      variantId: item.variantId || null,
      sku: item.sku || updated.sku,
      quantityChange: requested.quantity,
      reservedChange: 0,
      stockAfter: updated.stock,
      reservedStockAfter: updated.reservedStock,
      reason: `Devolución de pedido ${order.orderNumber}: ${cleanReason}`,
      actor: cleanActor,
      orderId,
    })
  }
}
