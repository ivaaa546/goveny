'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { SettingsSectionProps } from './types';

export function TrackingSection({ settings, onSaved }: SettingsSectionProps) {
  const [metaPixelId, setMetaPixelId] = useState(settings.metaPixelId);
  const { saving, run } = useSaveAction();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => settingsApi.saveMetaPixel(metaPixelId),
      () => onSaved('Meta Pixel actualizado correctamente.', { metaPixelId })
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">Conecta Meta Pixel para medir visitas, productos vistos, búsquedas, carritos, checkout y compras. Déjalo vacío para desactivar el seguimiento.</p>
      <Input label="ID del Pixel de Meta" value={metaPixelId} onChange={e => setMetaPixelId(e.target.value)} placeholder="Ej. 123456789012345" inputMode="numeric" />
      <Button type="submit" disabled={saving}>Guardar Pixel</Button>
    </form>
  );
}
