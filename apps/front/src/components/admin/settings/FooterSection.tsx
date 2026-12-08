'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { SettingsSectionProps } from './types';

export function FooterSection({ settings, onSaved }: SettingsSectionProps) {
  const [footerTagline, setFooterTagline] = useState(settings.footerTagline);
  const [footerCopyright, setFooterCopyright] = useState(settings.footerCopyright);
  const { saving, run } = useSaveAction();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => settingsApi.saveFooter({ tagline: footerTagline, copyright: footerCopyright }),
      () => onSaved('Footer actualizado correctamente.', { footerTagline, footerCopyright })
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">Personaliza la descripción de tu tienda y el texto legal que aparece debajo de los enlaces.</p>
      <Input label="Descripción del footer" value={footerTagline} onChange={e => setFooterTagline(e.target.value)} placeholder="Descripción breve de tu tienda (opcional)" />
      <Input label="Texto de derechos reservados" value={footerCopyright} onChange={e => setFooterCopyright(e.target.value)} placeholder="Todos los derechos reservados..." />
      <Button type="submit" disabled={saving}>Guardar texto</Button>
    </form>
  );
}
