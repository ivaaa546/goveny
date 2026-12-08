import { fetcher } from './api';
import type { Category } from '@/types';

const json = (body: unknown) => JSON.stringify(body);

export const listCategories = () => fetcher<Category[]>('/categories');

export const adminListCategories = () => fetcher<Category[]>('/admin/categories', { requireAuth: true });

export const adminCreateCategory = (body: unknown) =>
  fetcher('/admin/categories', { method: 'POST', requireAuth: true, body: json(body) });

export const adminUpdateCategory = (id: string, body: unknown) =>
  fetcher(`/admin/categories/${id}`, { method: 'PUT', requireAuth: true, body: json(body) });

export const setCategoryStatus = (id: string, status: string) =>
  fetcher(`/admin/categories/${id}/status`, { method: 'PATCH', requireAuth: true, body: json({ status }) });

export const adminDeleteCategory = (id: string) =>
  fetcher(`/admin/categories/${id}`, { method: 'DELETE', requireAuth: true });
