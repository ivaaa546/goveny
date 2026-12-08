'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { QuickLink } from '@/lib/settings';
import type { SettingsSectionProps } from './types';

export function QuickLinksSection({ settings, onSaved }: SettingsSectionProps) {
  const [active, setActive] = useState(settings.quickLinksActive);
  const [links, setLinks] = useState<QuickLink[]>(settings.quickLinks);
  const { saving, run } = useSaveAction();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => settingsApi.saveQuickLinks({ active, links }),
      () => onSaved('Enlaces rápidos actualizados correctamente.', { quickLinksActive: active, quickLinks: links })
    );
  };

  const addLink = () => setLinks([...links, { text: '', url: '' }]);
  const removeLink = (idx: number) => setLinks(links.filter((_, i) => i !== idx));
  const updateLink = (idx: number, field: keyof QuickLink, value: string) =>
    setLinks(links.map((link, i) => (i === idx ? { ...link, [field]: value } : link)));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-neutral-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-primary">Enlaces rápidos</h3>
          <p className="mt-1 text-sm text-neutral-500">Aparecen debajo del buscador en la tienda.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addLink}>+ Añadir enlace</Button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          id="qlActive"
          checked={active}
          onChange={e => setActive(e.target.checked)}
          className="w-4 h-4 text-accent rounded focus:ring-accent"
        />
        <label htmlFor="qlActive" className="text-sm font-medium text-neutral-700">
          Mostrar barra de enlaces rápidos
        </label>
      </div>

      <div className="space-y-4">
        {links.map((link, idx) => (
          <div key={idx} className="flex gap-4 items-start p-4 border border-neutral-100 bg-neutral-50 rounded-lg">
            <div className="flex-1 space-y-4">
              <Input
                label="Texto (Ej. Ofertas)"
                value={link.text}
                onChange={e => updateLink(idx, 'text', e.target.value)}
              />
              <Input
                label="URL (Ej. /productos?category=ofertas)"
                value={link.url}
                onChange={e => updateLink(idx, 'url', e.target.value)}
              />
            </div>
            <Button type="button" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 mt-7" onClick={() => removeLink(idx)}>
              Quitar
            </Button>
          </div>
        ))}
      </div>

      <Button type="submit" disabled={saving}>Guardar enlaces</Button>
    </form>
  );
}
