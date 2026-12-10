'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import * as inventoryApi from '@/services/inventory';
import { projectStock } from '@/lib/inventory';
import type { AdjustmentType, InventoryItem } from '@/types';

const OPERATIONS: Array<{ id: AdjustmentType; label: string }> = [
  { id: 'INCREASE', label: '+ Aumentar' },
  { id: 'DECREASE', label: '- Disminuir' },
  { id: 'SET', label: '= Establecer' },
];

interface AdjustStockModalProps {
  item: InventoryItem;
  onClose: () => void;
  /** Se invoca tras aplicar el ajuste; el llamador cierra el modal y recarga la lista. */
  onApplied: () => Promise<void> | void;
}

export function AdjustStockModal({ item, onClose, onApplied }: AdjustStockModalProps) {
  const [type, setType] = useState<AdjustmentType>('INCREASE');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { projectedStock, projectedAvailable, willConflict } = projectStock(
    item,
    type,
    parseInt(quantity, 10) || 0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedQty = parseInt(quantity, 10);
    if (isNaN(parsedQty)) {
      setError('Ingrese una cantidad válida');
      return;
    }
    if (!reason.trim()) {
      setError('El motivo del ajuste es obligatorio');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await inventoryApi.adjustInventory(item.id, {
        type,
        quantity: parsedQty,
        reason: reason.trim(),
      });
      await onApplied();
    } catch (err: unknown) {
      setError((err as Error).message || 'No se pudo aplicar el ajuste');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl border border-neutral-200 motion-panel max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-primary">Ajuste Manual de Inventario</h3>
            <p className="text-xs text-neutral-500 font-mono mt-0.5">
              SKU: {item.sku} • {item.productName}
              {item.variantName ? ` (${item.variantName})` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 p-1"
            aria-label="Cerrar modal de ajuste"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Saldos actuales */}
        <div className="grid grid-cols-3 gap-3 p-3.5 bg-neutral-50 rounded-xl mb-4 text-center">
          <div>
            <span className="block text-xs text-neutral-500">Físico Actual</span>
            <span className="text-lg font-bold font-mono text-neutral-800">{item.stock}</span>
          </div>
          <div>
            <span className="block text-xs text-neutral-500">Reservadas</span>
            <span className="text-lg font-bold font-mono text-amber-600">{item.reservedStock}</span>
          </div>
          <div>
            <span className="block text-xs text-neutral-500">Disponible</span>
            <span className="text-lg font-bold font-mono text-emerald-700">{item.availableStock}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Operación de Ajuste
            </label>
            <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-2">
              {OPERATIONS.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setType(op.id)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium border text-center transition-colors ${
                    type === op.id
                      ? 'border-primary bg-primary text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Cantidad
            </label>
            <input
              type="number"
              min={type === 'SET' ? 0 : 1}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Motivo del Ajuste (Obligatorio)
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Conteo físico mensual, Merma, Devolución proveedor..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Previsualización del saldo resultante */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
              willConflict
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-neutral-50 border-neutral-200 text-neutral-700'
            }`}
          >
            {willConflict ? (
              <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            )}
            <div>
              <span className="font-semibold">Nuevo saldo físico resultante: {projectedStock}</span>
              <span className="block text-neutral-500 mt-0.5">
                Disponible proyectado: {projectedAvailable} (Reservadas: {item.reservedStock})
              </span>
              {willConflict && (
                <span className="block text-red-700 font-semibold mt-1">
                  No es posible reducir el stock por debajo de las {item.reservedStock} unidades reservadas.
                </span>
              )}
            </div>
          </div>

          {error && (
            <div role="alert" className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting || willConflict}>
              {submitting ? 'Aplicando...' : 'Confirmar Ajuste'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
