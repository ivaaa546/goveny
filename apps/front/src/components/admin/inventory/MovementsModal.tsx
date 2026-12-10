'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import * as inventoryApi from '@/services/inventory';
import { movementLabel } from '@/lib/inventory';
import type { InventoryItem, InventoryMovementDTO } from '@/types';

const FIRST_PAGE = 1;

interface MovementsModalProps {
  item: InventoryItem;
  onClose: () => void;
}

export function MovementsModal({ item, onClose }: MovementsModalProps) {
  const [movements, setMovements] = useState<InventoryMovementDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    inventoryApi
      .listInventoryMovements(item.id, FIRST_PAGE)
      .then((data) => {
        if (cancelled) return;
        setMovements(data.movements);
        setTotal(data.total);
      })
      .catch((err: unknown) => {
        if (!cancelled) alert((err as Error).message || 'Error al cargar movimientos');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [item.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-xl border border-neutral-200 max-h-[90dvh] flex flex-col motion-panel">
        <div className="flex items-start justify-between pb-4 border-b border-neutral-100">
          <div>
            <h3 className="text-xl font-bold text-primary">Historial de Movimientos</h3>
            <p className="text-xs text-neutral-500 font-mono mt-0.5">
              SKU: {item.sku} • {item.productName}
              {item.variantName ? ` (${item.variantName})` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 p-1"
            aria-label="Cerrar modal de historial"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {loading ? (
            <div className="text-center py-8 text-neutral-500">Cargando movimientos...</div>
          ) : movements.length === 0 ? (
            <div className="text-center py-8 text-neutral-500 text-sm">
              Este SKU aún no tiene movimientos de inventario registrados.
            </div>
          ) : (
            <div className="space-y-3">
              {movements.map((mov) => (
                <div
                  key={mov.id}
                  className="p-3.5 rounded-xl border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors text-xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-neutral-800">{movementLabel(mov.type)}</span>
                    <span className="text-neutral-400 font-mono text-[11px]">
                      {new Date(mov.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-neutral-600 mb-1">
                    <div>
                      <span>Variación física: </span>
                      <strong
                        className={
                          mov.quantityChange > 0
                            ? 'text-emerald-700'
                            : mov.quantityChange < 0
                            ? 'text-red-700'
                            : 'text-neutral-500'
                        }
                      >
                        {mov.quantityChange > 0 ? `+${mov.quantityChange}` : mov.quantityChange}
                      </strong>
                      <span className="mx-2">•</span>
                      <span>Variación reserva: </span>
                      <strong
                        className={
                          mov.reservedChange > 0
                            ? 'text-amber-700'
                            : mov.reservedChange < 0
                            ? 'text-neutral-700'
                            : 'text-neutral-500'
                        }
                      >
                        {mov.reservedChange > 0 ? `+${mov.reservedChange}` : mov.reservedChange}
                      </strong>
                    </div>
                    <div className="font-mono text-neutral-500">
                      Saldo: <strong>{mov.stockAfter}</strong> (Res: {mov.reservedStockAfter})
                    </div>
                  </div>

                  <div className="text-neutral-500 mt-1 flex items-center justify-between text-[11px]">
                    <span>Motivo/Ref: {mov.reason || 'Sin motivo especificado'}</span>
                    {mov.actor && <span className="text-neutral-400">Actor: {mov.actor}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
          <span>
            Total: {total} movimientos (Pág. {FIRST_PAGE})
          </span>
          <Button size="sm" variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}
