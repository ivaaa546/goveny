'use client';

import React, { useEffect, useState, useCallback } from 'react';
import * as inventoryApi from '@/services/inventory';
import { InventoryItem, InventoryFilter } from '@/types';
import { Pagination } from '@/components/ui/Pagination';
import { InventoryFilters } from '@/components/admin/inventory/InventoryFilters';
import { InventoryTable } from '@/components/admin/inventory/InventoryTable';
import { AdjustStockModal } from '@/components/admin/inventory/AdjustStockModal';
import { MovementsModal } from '@/components/admin/inventory/MovementsModal';

export default function AdminInventario() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null);
  const [movementsItem, setMovementsItem] = useState<InventoryItem | null>(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '15',
        filter,
        ...(search ? { search } : {}),
      });

      const data = await inventoryApi.listInventory(queryParams.toString());

      setItems(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      setError((err as Error).message || 'Error al cargar el inventario');
    } finally {
      setLoading(false);
    }
  }, [page, filter, search]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-primary">Inventario por SKU</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Control físico, reservas activas, disponibilidad para venta y trazabilidad de movimientos.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <InventoryFilters
        search={search}
        filter={filter}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onFilterChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
      />

      <InventoryTable
        items={items}
        loading={loading}
        onShowHistory={setMovementsItem}
        onAdjust={setAdjustingItem}
      />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        pageSize={10}
        onPageChange={setPage}
      />

      {adjustingItem && (
        <AdjustStockModal
          item={adjustingItem}
          onClose={() => setAdjustingItem(null)}
          onApplied={async () => {
            setAdjustingItem(null);
            await loadInventory();
          }}
        />
      )}

      {movementsItem && <MovementsModal item={movementsItem} onClose={() => setMovementsItem(null)} />}
    </div>
  );
}
