import { fetcher } from './api';
import type { InventoryListResponse, InventoryMovementDTO } from '@/types';

/** `query` es el querystring ya armado (sin `?`). */
export const listInventory = (query: string) =>
  fetcher<InventoryListResponse>(`/admin/inventory?${query}`, { requireAuth: true });

export const listInventoryMovements = (itemId: string, page: number, limit = 10) =>
  fetcher<{ movements: InventoryMovementDTO[]; total: number }>(
    `/admin/inventory/${encodeURIComponent(itemId)}/movements?page=${page}&limit=${limit}`,
    { requireAuth: true }
  );

export const adjustInventory = (itemId: string, body: unknown) =>
  fetcher(`/admin/inventory/${encodeURIComponent(itemId)}/adjustments`, {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify(body),
  });
