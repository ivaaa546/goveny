import React from 'react';
import { History, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/BadgeCard';
import type { InventoryItem } from '@/types';

interface InventoryTableProps {
  items: InventoryItem[];
  loading: boolean;
  onShowHistory: (item: InventoryItem) => void;
  onAdjust: (item: InventoryItem) => void;
}

export function InventoryTable({ items, loading, onShowHistory, onAdjust }: InventoryTableProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse text-sm">
        <thead className="bg-neutral-50 border-b border-neutral-200">
          <tr>
            <th className="p-4 text-neutral-600 font-semibold">SKU</th>
            <th className="p-4 text-neutral-600 font-semibold">Producto / Detalle</th>
            <th className="p-4 text-neutral-600 font-semibold text-center">Físico</th>
            <th className="p-4 text-neutral-600 font-semibold text-center">Reservado</th>
            <th className="p-4 text-neutral-600 font-semibold text-center">Disponible</th>
            <th className="p-4 text-neutral-600 font-semibold">Estado</th>
            <th className="p-4 text-neutral-600 font-semibold text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-neutral-500">
                Cargando inventario...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-neutral-500">
                No se encontraron SKU para los filtros seleccionados.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/75">
                <td className="p-4 font-mono font-medium text-neutral-800">{item.sku}</td>
                <td className="p-4">
                  <div className="font-medium text-primary">{item.productName}</div>
                  {item.variantName ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500 font-normal mt-0.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
                      {item.variantName}
                    </span>
                  ) : (
                    <span className="text-[11px] text-neutral-400 font-normal">Producto Simple</span>
                  )}
                </td>
                <td className="p-4 text-center font-mono text-neutral-700 font-medium">{item.stock}</td>
                <td className="p-4 text-center font-mono">
                  {item.reservedStock > 0 ? (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold text-xs border border-amber-200">
                      {item.reservedStock}
                    </span>
                  ) : (
                    <span className="text-neutral-400 text-xs">0</span>
                  )}
                </td>
                <td className="p-4 text-center font-mono">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-md font-bold text-xs ${
                      item.availableStock <= 0
                        ? 'bg-red-100 text-red-700'
                        : item.availableStock <= 5
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.availableStock}
                  </span>
                </td>
                <td className="p-4">
                  <Badge variant={item.status === 'ACTIVE' ? 'success' : 'default'}>
                    {item.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                  </Badge>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onShowHistory(item)}
                      className="inline-flex items-center gap-1.5 text-xs"
                    >
                      <History className="h-3.5 w-3.5" />
                      Historial
                    </Button>
                    <Button size="sm" onClick={() => onAdjust(item)} className="inline-flex items-center gap-1.5 text-xs">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Ajustar
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
