import React from 'react';
import { Search } from 'lucide-react';
import type { InventoryFilter } from '@/types';

const FILTER_TABS: Array<{ id: InventoryFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'out_of_stock', label: 'Agotados' },
  { id: 'low_stock', label: 'Stock Bajo (≤ 5)' },
  { id: 'has_reserved', label: 'Con Reservas' },
];

interface InventoryFiltersProps {
  search: string;
  filter: InventoryFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: InventoryFilter) => void;
}

export function InventoryFilters({ search, filter, onSearchChange, onFilterChange }: InventoryFiltersProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
      <div className="relative w-full min-w-0 max-w-md flex-1 sm:w-auto sm:min-w-[280px]">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Buscar por producto, variante o SKU..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-neutral-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar inventario">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={`min-h-11 rounded-lg px-4 text-sm font-medium transition-colors ${
              filter === tab.id
                ? 'bg-primary text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
