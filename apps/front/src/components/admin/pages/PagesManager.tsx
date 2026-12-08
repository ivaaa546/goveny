'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import * as pagesApi from '@/services/pages';
import type { AdminPage } from '@/services/pages';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/BadgeCard';
import { PageForm } from './PageForm';

type Editing = { page: AdminPage | null } | null;

export default function PagesManager() {
  const [pages, setPages] = useState<AdminPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<Editing>(null);

  const load = useCallback(async () => {
    try {
      setPages(await pagesApi.adminListPages());
      setError('');
    } catch (err: any) {
      setError(err.message || 'Error cargando las páginas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaved = (text: string) => {
    setEditing(null);
    setMessage(text);
    window.setTimeout(() => setMessage(''), 3500);
    load();
  };

  const handleDelete = async (page: AdminPage) => {
    if (!confirm(`¿Eliminar la página "${page.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      await pagesApi.adminDeletePage(page.id);
      handleSaved('Página eliminada.');
    } catch (err: any) {
      alert(err.message || 'Error al eliminar');
    }
  };

  if (loading) return <div className="p-8">Cargando...</div>;

  return (
    <div className="pb-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-primary">Páginas</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">
            Crea páginas de información como Sobre nosotros, Envíos, Política de privacidad o Términos y condiciones.
          </p>
        </div>
        {!editing && (
          <Button type="button" onClick={() => setEditing({ page: null })}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Nueva página
          </Button>
        )}
      </div>

      {message && (
        <div role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      )}

      {editing ? (
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="mb-6 text-xl font-bold text-primary">{editing.page ? 'Editar página' : 'Nueva página'}</h2>
          <PageForm key={editing.page?.id ?? 'new'} page={editing.page} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </section>
      ) : pages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
          Todavía no hay páginas. Crea la primera con "Nueva página".
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          {pages.map((page) => (
            <li key={page.id} className="flex flex-wrap items-center justify-between gap-4 p-4 md:px-6">
              <div className="min-w-0 space-y-1">
                <p className="truncate font-semibold text-primary">{page.title}</p>
                <p className="text-xs text-neutral-500">/p/{page.slug}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Badge variant={page.published ? 'success' : 'warning'}>{page.published ? 'Publicada' : 'Borrador'}</Badge>
                  {page.showInFooter && <Badge>En el footer</Badge>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {page.published && (
                  <Link href={`/p/${page.slug}`} target="_blank" className="px-2 text-sm font-medium text-neutral-700 hover:underline">
                    Ver
                  </Link>
                )}
                <Button type="button" size="sm" variant="outline" onClick={() => setEditing({ page })}>Editar</Button>
                <Button type="button" size="sm" variant="danger" onClick={() => handleDelete(page)}>Eliminar</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
