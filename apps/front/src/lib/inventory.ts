import type { AdjustmentType, InventoryMovementDTO } from '@/types';

/** Saldo resultante de aplicar un ajuste manual, antes de enviarlo al servidor. */
export function projectStock(
  item: { stock: number; reservedStock: number },
  type: AdjustmentType,
  quantity: number
) {
  let projectedStock = item.stock;
  if (type === 'INCREASE') projectedStock = item.stock + quantity;
  else if (type === 'DECREASE') projectedStock = item.stock - quantity;
  else if (type === 'SET') projectedStock = quantity;

  return {
    projectedStock,
    projectedAvailable: Math.max(0, projectedStock - item.reservedStock),
    // No se puede dejar el stock físico por debajo de lo reservado (RN-007)
    willConflict: projectedStock < item.reservedStock,
  };
}

const MOVEMENT_LABELS: Record<string, string> = {
  AJUSTE_MANUAL: 'Ajuste Manual',
  RESERVA_PEDIDO: 'Reserva de Pedido',
  SALIDA_PEDIDO: 'Salida por Despacho',
  LIBERACION_PEDIDO: 'Liberación por Cancelación',
  REPOSICION_PEDIDO: 'Reposición de Stock',
};

export function movementLabel(type: InventoryMovementDTO['type'] | string): string {
  return MOVEMENT_LABELS[type] ?? '';
}
