'use client';

import React, { useState } from 'react';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import * as pagesApi from '@/services/pages';
import type { AdminPage, PageInput } from '@/services/pages';

const MAX_CONTENT = 50000;

const slugFromTitle = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

interface PageFormProps {
  page: AdminPage | null;
  onSaved: (message: string) => void;
  onCancel: () => void;
}

export function PageForm({ page, onSaved, onCancel }: PageFormProps) {
  const [title, setTitle] = useState(page?.title ?? '');
  const [slug, setSlug] = useState(page?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(page));
  const [content, setContent] = useState(page?.content ?? '');
  const [published, setPublished] = useState(page?.published ?? true);
  const [showInFooter, setShowInFooter] = useState(page?.showInFooter ?? true);
  const [position, setPosition] = useState(String(page?.position ?? 0));
  const { saving, run } = useSaveAction();

  const handleTitle = (value: string) => {
    setTitle(value);
    if (!slugTouched) setSlug(slugFromTitle(value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body: PageInput = {
      title,
      slug: slug || slugFromTitle(title),
      content,
      published,
      showInFooter,
      position: Number(position) || 0,
    };
    run(
      () => (page ? pagesApi.adminUpdatePage(page.id, body) : pagesApi.adminCreatePage(body)),
      () => onSaved(page ? 'Página actualizada correctamente.' : 'Página creada correctamente.')
    );
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <Input label="Título" value={title} onChange={(e) => handleTitle(e.target.value)} placeholder="Política de privacidad" required />

      <div className="space-y-2">
        <Input
          label="URL de la página"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          placeholder="politica-de-privacidad"
        />
        <p className="text-xs text-neutral-500">Se verá en /p/{slug || 'url-de-la-pagina'}. Solo minúsculas, números y guiones.</p>
      </div>

      <div className="flex flex-col space-y-2">
        <label htmlFor="page-content" className="text-sm font-medium text-neutral-700">Contenido</label>
        <textarea
          id="page-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MAX_CONTENT}
          rows={16}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          placeholder={'## Título de sección\n\nEscribe aquí el texto. Usa **negrita**, listas con "-" y [enlaces](https://...).'}
        />
        <div className="flex justify-between text-xs text-neutral-500">
          <span>Formato Markdown: ## títulos, **negrita**, listas con - y [texto](enlace).</span>
          <span>{content.length}/{MAX_CONTENT}</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
        <fieldset className="space-y-3">
          <legend className="sr-only">Visibilidad</legend>
          <label className="flex items-center gap-3 text-sm text-neutral-800">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4" />
            Publicada (visible para los clientes)
          </label>
          <label className="flex items-center gap-3 text-sm text-neutral-800">
            <input type="checkbox" checked={showInFooter} onChange={(e) => setShowInFooter(e.target.checked)} className="h-4 w-4" />
            Mostrar enlace en el pie de página
          </label>
        </fieldset>
        <Input label="Orden" type="number" min={0} max={9999} value={position} onChange={(e) => setPosition(e.target.value)} />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>{page ? 'Guardar cambios' : 'Crear página'}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}
