import { fetcher } from './api';

export interface FooterPageLink {
  title: string;
  slug: string;
}

export interface PublicPage extends FooterPageLink {
  content: string;
  updatedAt: string;
}

export interface AdminPage extends PublicPage {
  id: string;
  published: boolean;
  showInFooter: boolean;
  position: number;
}

export type PageInput = Pick<AdminPage, 'title' | 'slug' | 'content' | 'published' | 'showInFooter' | 'position'>;

const json = (body: unknown) => JSON.stringify(body);

export const listFooterPages = () => fetcher<FooterPageLink[]>('/pages');

export const getPublicPage = (slug: string) => fetcher<PublicPage>(`/pages/${encodeURIComponent(slug)}`);

export const adminListPages = () => fetcher<AdminPage[]>('/admin/pages', { requireAuth: true });

export const adminCreatePage = (body: PageInput) =>
  fetcher<AdminPage>('/admin/pages', { method: 'POST', requireAuth: true, body: json(body) });

export const adminUpdatePage = (id: string, body: PageInput) =>
  fetcher<AdminPage>(`/admin/pages/${id}`, { method: 'PUT', requireAuth: true, body: json(body) });

export const adminDeletePage = (id: string) =>
  fetcher(`/admin/pages/${id}`, { method: 'DELETE', requireAuth: true });
