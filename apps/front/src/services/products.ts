import { fetcher } from './api';
import type { Product, ProductVariant } from '@/types';

const json = (body: unknown) => JSON.stringify(body);

// Tienda pública

/** `query` es el querystring ya armado (sin `?`), p. ej. `search=camisa&sort=price`. */
export const listProducts = (query = '') => fetcher<Product[]>(`/products${query ? `?${query}` : ''}`);

export const getProductBySlug = (slug: string) => fetcher<Product>(`/products/${slug}`);

export const getProductsByIds = (idsParam: string) => fetcher<Product[]>(`/products?ids=${idsParam}`);

export const searchProducts = (term: string) =>
  fetcher<Product[]>(`/products?search=${encodeURIComponent(term)}`);

// Administración

export const adminListProducts = () => fetcher<Product[]>('/admin/products', { requireAuth: true });

export const adminCreateProduct = <T = { id: string }>(body: unknown) =>
  fetcher<T>('/admin/products', { method: 'POST', requireAuth: true, body: json(body) });

export const adminUpdateProduct = (id: string, body: unknown) =>
  fetcher(`/admin/products/${id}`, { method: 'PUT', requireAuth: true, body: json(body) });

export const setProductStatus = (id: string, status: 'ACTIVE' | 'INACTIVE') =>
  fetcher(`/admin/products/${id}/status`, { method: 'PATCH', requireAuth: true, body: json({ status }) });

export const setProductFeatured = (id: string, featured: boolean) =>
  fetcher(`/admin/products/${id}/featured`, { method: 'PATCH', requireAuth: true, body: json({ featured }) });

// Variantes

export const adminListVariants = (productId: string) =>
  fetcher<ProductVariant[]>(`/admin/products/${productId}/variants`, { requireAuth: true });

export const adminCreateVariant = (productId: string, body: unknown) =>
  fetcher<ProductVariant>(`/admin/products/${productId}/variants`, {
    method: 'POST',
    requireAuth: true,
    body: json(body),
  });

export const adminUpdateVariant = (productId: string, variantId: string, body: unknown) =>
  fetcher<ProductVariant>(`/admin/products/${productId}/variants/${variantId}`, {
    method: 'PUT',
    requireAuth: true,
    body: json(body),
  });

export const adminDeleteVariant = (productId: string, variantId: string) =>
  fetcher(`/admin/products/${productId}/variants/${variantId}`, { method: 'DELETE', requireAuth: true });
