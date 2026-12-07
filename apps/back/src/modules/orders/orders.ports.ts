import type { Transaction } from '../../lib/database'

export interface ItemAReservar {
  productId: string
  variantId?: string | null
  productName: string
  sku?: string | null
  quantity: number
}

export interface ItemDevuelto {
  orderItemId: string
  quantity: number
  condition: 'APTO_VENTA' | 'DANADO' | 'INSPECCION'
  restocked?: boolean
}

/**
 * Lo que `orders` necesita del inventario. Todas las operaciones corren
 * dentro de la transacción del pedido para que se confirmen o reviertan juntas.
 */
export interface InventoryPort {
  reservar(tx: Transaction, orderId: string, orderNumber: string, items: ItemAReservar[]): Promise<void>
  despachar(tx: Transaction, orderId: string): Promise<void>
  liberar(tx: Transaction, orderId: string, reason: string, actor?: string): Promise<void>
  reponer(
    tx: Transaction,
    orderId: string,
    reason: string,
    actor?: string,
    returnItems?: ItemDevuelto[]
  ): Promise<void>
}
