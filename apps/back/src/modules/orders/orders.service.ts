import { db, runInTransaction, type Db } from '../../lib/database'
import * as repository from './orders.repository'
import { AppError } from '../../lib/errors'
import { OrderStatus, ShippingType, PaymentMethod } from '../../types/domain'
import {
  canTransitionTo,
  calculateOrderTotals,
  consolidateOrderItems,
  canCancelOrder,
  canReturnOrder,
} from '../../types/domain.rules'
import { AuthoritativeOrderResponse } from '../../types/orders.contract'
import { ValidatedOrderData } from './orders.validation'
import type { InventoryPort, ItemDevuelto } from './orders.ports'
import { prepararLineas } from './orders.lines'
import { aRespuestaAutoritativa } from './orders.response'
import { inventoryPort } from '../inventory/inventory.port'

// Punto de composición: el servicio solo conoce el puerto, no las funciones de inventario.
let inventario: InventoryPort = inventoryPort

/** Sustituye el inventario (para pruebas). Devuelve una función que restaura el anterior. */
export function usarInventario(puerto: InventoryPort): () => void {
  const anterior = inventario
  inventario = puerto
  return () => {
    inventario = anterior
  }
}

function formatearNumeroPedido(consecutivo: number): string {
  return `#${String(consecutivo).padStart(4, '0')}`
}

function normalizarMotivo(motivo: unknown, porDefecto: string): string {
  return typeof motivo === 'string' && motivo.trim() ? motivo.trim() : porDefecto
}

function normalizarActor(actor: unknown): string {
  return typeof actor === 'string' && actor.trim() ? actor.trim() : 'ADMIN'
}

/**
 * Genera el siguiente número de pedido único y creciente desde la secuencia de PostgreSQL (T-011, T-016, DT-003).
 */
export async function generateOrderNumber(tx?: Db): Promise<string> {
  const client = tx ?? db
  for (let attempt = 0; attempt < 5; attempt++) {
    let orderNum = ''
    try {
      const res = await repository.callOrderNumberFunction(client)
      if (res[0]?.num) orderNum = res[0].num
    } catch {
      try {
        const res = await repository.nextOrderSequenceValue(client)
        const val = res[0]?.val ? Number(res[0].val) : 1
        orderNum = formatearNumeroPedido(val)
      } catch {
        const count = await repository.countOrders(client)
        orderNum = formatearNumeroPedido(count + 1)
      }
    }

    if (!orderNum) {
      const count = await repository.countOrders(client)
      orderNum = formatearNumeroPedido(count + 1)
    }

    const exists = await repository.findByNumber(client, orderNum)
    if (!exists) {
      return orderNum
    }
  }

  const count = await repository.countOrders(client)
  return formatearNumeroPedido(count + 1)
}

/**
 * Crea un pedido con validación atómica, consolidación de líneas, descuento condicional de stock
 * y generación de números únicos (T-014, T-015, T-016, DT-001, DT-002, DT-003).
 */
export async function createOrder(data: ValidatedOrderData): Promise<AuthoritativeOrderResponse> {
  // DT-001: Consolidar líneas repetidas por productId antes de interactuar con la persistencia
  const consolidatedItems = consolidateOrderItems(data.items)

  return runInTransaction(async (tx) => {
    // 1. Obtener costo de envío vigente de la configuración
    const settings = await repository.findSettings(tx)
    const shippingCost = settings?.shippingType === ShippingType.FREE ? 0 : Number(settings?.shippingAmount ?? 30)

    // 2. Verificar existencia y obtener snapshots de los productos; luego validar y preparar las líneas
    const productIds = Array.from(new Set(consolidatedItems.map((i) => i.productId)))
    const products = await repository.findProductsWithVariants(tx, productIds)

    if (products.length !== productIds.length) {
      const foundIds = new Set(products.map((p) => p.id))
      const missing = productIds.filter((id) => !foundIds.has(id))
      throw AppError.notFound(`Uno o más productos no existen: ${missing.join(', ')}`)
    }

    const productsMap = new Map(products.map((p) => [p.id, p]))

    const preparedItems = prepararLineas(consolidatedItems, productsMap)

    // 3. Calcular importes autoritativos de servidor con precisión monetaria (T-006, DT-005)
    const itemsForCalculation = preparedItems.map((item) => ({
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    }))

    const { subtotal, total } = calculateOrderTotals(itemsForCalculation, shippingCost)

    // 4. T-016: Generar número de pedido único y creciente
    const orderNumber = await generateOrderNumber(tx)

    // 5. Persistir el pedido y las líneas consolidadas
    const createdOrder = await repository.createWithItems(tx, {
        orderNumber,
        status: OrderStatus.PENDIENTE,
        subtotal,
        shippingCost,
        total,
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
        customerName: data.customer.fullName,
        customerPhone: data.customer.phone,
        customerEmail: data.customer.email,
        department: data.address.department,
        municipality: data.address.municipality,
        exactAddress: data.address.exactAddress,
        reference: data.address.reference,
        items: {
          create: preparedItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            productName: item.productName,
            variantName: item.variantName ?? null,
            sku: item.sku,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
          })),
        },
      })

    // 6. T-003, DT-004, DT-005: Reserva atómica de inventario dentro de la transacción
    await inventario.reservar(
      tx,
      createdOrder.id,
      orderNumber,
      preparedItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        productName: item.productName,
        sku: item.sku,
        quantity: item.quantity,
      }))
    )

    // 7. Retornar contrato autoritativo completo (T-008)
    return aRespuestaAutoritativa(createdOrder)
  })
}

// Gestión admin (CU-007)
export async function listAll(filters: { status?: OrderStatus }) {
  return repository.list(filters.status)
}

export async function getById(id: string) {
  const order = await repository.findWithItems(id)
  if (!order) {
    throw AppError.notFound('Pedido no encontrado')
  }
  return order
}

// Gestión de Cancelaciones y Devoluciones con ciclo de inventario (T-003, DT-004)
export async function cancelOrder(id: string, reason: string, actor: string = 'ADMIN') {
  const cleanReason = normalizarMotivo(reason, 'Cancelación de pedido')
  const cleanActor = normalizarActor(actor)

  return runInTransaction(async (tx) => {
    const existing = await repository.findWithItems(id, tx)
    if (!existing) {
      throw AppError.notFound('Pedido no encontrado')
    }

    if (existing.status === OrderStatus.CANCELADO) {
      throw AppError.conflict('El pedido ya ha sido cancelado previamente')
    }

    if (!canCancelOrder(existing.status as OrderStatus)) {
      throw AppError.badRequest(
        `No es posible cancelar un pedido en estado "${existing.status}". Solo se permite cancelar pedidos antes de su despacho.`
      )
    }

    await inventario.liberar(tx, id, cleanReason, cleanActor)

    return repository.findWithReturnsOrThrow(tx, id)
  })
}

export type ReturnItemInput = ItemDevuelto

export async function returnOrder(
  id: string,
  reason: string,
  actor: string = 'ADMIN',
  returnItems?: ReturnItemInput[]
) {
  const cleanReason = normalizarMotivo(reason, 'Devolución de pedido')
  const cleanActor = normalizarActor(actor)

  return runInTransaction(async (tx) => {
    const existing = await repository.findWithItems(id, tx)
    if (!existing) {
      throw AppError.notFound('Pedido no encontrado')
    }

    if (existing.status === OrderStatus.DEVUELTO) {
      throw AppError.conflict('El pedido ya ha sido devuelto previamente')
    }

    if (!canReturnOrder(existing.status as OrderStatus)) {
      throw AppError.badRequest(
        `Solo se pueden devolver pedidos en estado "${OrderStatus.ENTREGADO}" o "${OrderStatus.RETORNANDO}". Estado actual: "${existing.status}".`
      )
    }

    await inventario.reponer(tx, id, cleanReason, cleanActor, returnItems)

    return repository.findWithReturnsOrThrow(tx, id)
  })
}

export async function markOrderReturning(id: string, reason: string, actor: string = 'ADMIN') {
  const cleanReason = normalizarMotivo(reason, 'Paquete no entregado')
  const cleanActor = normalizarActor(actor)

  return runInTransaction(async (tx) => {
    const order = await repository.findById(tx, id)
    if (!order) throw AppError.notFound('Pedido no encontrado')
    if (order.status !== OrderStatus.ENVIADO) {
      throw AppError.badRequest(`Solo se puede iniciar el retorno desde "${OrderStatus.ENVIADO}"`)
    }

    return repository.update(tx, id, {
        status: OrderStatus.RETORNANDO,
        returningAt: new Date(),
        returningReason: cleanReason,
        returningBy: cleanActor,
      })
  })
}

export async function advanceStatus(
  id: string,
  newStatus: OrderStatus,
  reason?: string,
  actor?: string
) {
  if (newStatus === OrderStatus.CANCELADO) {
    return cancelOrder(id, reason || 'Cancelado por administración', actor || 'ADMIN')
  }

  if (newStatus === OrderStatus.DEVUELTO) {
    return returnOrder(id, reason || 'Devolución procesada por administración', actor || 'ADMIN')
  }

  return runInTransaction(async (tx) => {
    const order = await repository.findByIdOrThrow(tx, id)

    // RN-006: validar transición secuencial
    if (!canTransitionTo(order.status as OrderStatus, newStatus)) {
      throw AppError.badRequest(`Transición de estado inválida: ${order.status} → ${newStatus}`)
    }

    if (newStatus === OrderStatus.ENVIADO) {
      await inventario.despachar(tx, id)
    }

    return repository.update(tx, id, { status: newStatus })
  })
}
