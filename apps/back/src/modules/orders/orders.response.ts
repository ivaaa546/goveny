import { OrderStatus } from '../../types/domain'
import type { AuthoritativeOrderResponse } from '../../types/orders.contract'
import type * as repository from './orders.repository'

type PedidoCreado = Awaited<ReturnType<typeof repository.createWithItems>>

/** Contrato autoritativo que se devuelve al cliente tras crear un pedido (T-008). */
export function aRespuestaAutoritativa(pedido: PedidoCreado): AuthoritativeOrderResponse {
  return {
    orderId: pedido.id,
    orderNumber: pedido.orderNumber,
    status: pedido.status as OrderStatus,
    items: pedido.items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      productName: i.productName,
      variantName: i.variantName,
      sku: i.sku,
      quantity: i.quantity,
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.unitPrice) * i.quantity,
    })),
    subtotal: Number(pedido.subtotal),
    shippingCost: Number(pedido.shippingCost),
    total: Number(pedido.total),
    currency: 'GTQ',
    customer: {
      fullName: pedido.customerName,
      phone: pedido.customerPhone,
      ...(pedido.customerEmail ? { email: pedido.customerEmail } : {}),
    },
    createdAt: pedido.createdAt.toISOString(),
  }
}
