import { fetcher } from './api';

const put = (path: string, body: unknown) =>
  fetcher(`/admin/settings/${path}`, { method: 'PUT', requireAuth: true, body: JSON.stringify(body) });

/** Configuración pública de la tienda. El llamador define la forma que necesita. */
export const getSettings = <T = any>() => fetcher<T>('/settings');

export const saveStoreName = (storeName: string) => put('store-name', { storeName });
export const saveLogo = (logoUrl: string) => put('logo', { logoUrl });
export const saveShipping = (shipping: { type: string; amount: number }) => put('shipping', shipping);
export const saveMetaPixel = (metaPixelId: string) => put('meta-pixel', { metaPixelId });
export const saveFooter = (footer: { tagline: string; copyright: string }) => put('footer', footer);
export const saveBanners = (banners: unknown[]) => put('banners', { banners });
export const saveQuickLinks = (quickLinks: { active: boolean; links: unknown[] }) => put('quick-links', quickLinks);
