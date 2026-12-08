import { fetcher } from './api';
import type { AuthoritativeOrderResponse } from '@/types';

const json = (body: unknown) => JSON.stringify(body);

// Tienda pública

export const createOrder = (payload: unknown) =>
  fetcher<AuthoritativeOrderResponse>('/orders', { method: 'POST', body: json(payload) });

// Administración

export const adminListOrders = <T>() => fetcher<T[]>('/admin/orders', { requireAuth: true });

export const adminGetOrder = <T = unknown>(id: string) =>
  fetcher<T>(`/admin/orders/${id}`, { requireAuth: true });

export const setOrderStatus = (id: string, status: string) =>
  fetcher(`/admin/orders/${id}/status`, { method: 'PATCH', requireAuth: true, body: json({ status }) });

export const cancelOrder = (id: string, body: { reason: string; actor: string }) =>
  fetcher(`/admin/orders/${id}/cancel`, { method: 'POST', requireAuth: true, body: json(body) });

export const returnOrder = (id: string, body: unknown) =>
  fetcher(`/admin/orders/${id}/return`, { method: 'POST', requireAuth: true, body: json(body) });

export const markOrderReturning = (id: string, body: { reason: string; actor: string }) =>
  fetcher(`/admin/orders/${id}/returning`, { method: 'POST', requireAuth: true, body: json(body) });
