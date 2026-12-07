import type { InventoryPort } from '../orders/orders.ports'
import * as reservations from './inventory.reservations'

/** Implementación real del puerto de inventario que consume `orders`. */
export const inventoryPort: InventoryPort = {
  reservar: reservations.reserveOrderInventory,
  despachar: reservations.shipOrderInventory,
  liberar: reservations.releaseOrderInventory,
  reponer: reservations.restoreOrderInventory,
}
