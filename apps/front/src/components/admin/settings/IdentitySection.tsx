'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { uploadImage } from '@/services/uploads';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { SettingsSectionProps } from './types';

export function IdentitySection({ settings, onSaved }: SettingsSectionProps) {
  const [storeName, setStoreName] = useState(settings.storeName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const { saving, run } = useSaveAction();

  const handleSaveStoreName = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => settingsApi.saveStoreName(storeName),
      () => onSaved('Nombre de la tienda actualizado correctamente.', { storeName })
    );
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file, { kind: 'logo', errorMessage: 'No se pudo subir el logo' });
      setLogoUrl(url);
      await settingsApi.saveLogo(url);
      onSaved('Logo actualizado correctamente.', { logoUrl: url });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = () =>
    run(
      () => settingsApi.saveLogo(''),
      () => {
        setLogoUrl('');
        onSaved('Logo eliminado. Se mostrará el nombre de la tienda.', { logoUrl: '' });
      }
    );

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveStoreName} className="space-y-4 max-w-md">
        <Input label="Nombre de la Tienda" type="text" required value={storeName} onChange={e => setStoreName(e.target.value)} />
        <Button type="submit" disabled={saving}>Guardar nombre</Button>
      </form>
      <div className="border-t border-neutral-100 pt-6 max-w-2xl">
        <label className="text-sm font-medium text-neutral-700">Logo de la tienda</label>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">Se adapta a logos horizontales, cuadrados o verticales. Dimensión recomendada: 600 × 150 px para logos horizontales. En escritorio reserva hasta 240 × 56 px. Usa PNG o SVG con fondo transparente.</p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-36 items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-2">
            {logoUrl ? <img src={logoUrl} alt="Vista previa del logo" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-neutral-400">Sin logo</span>}
          </div>
          <div className="flex flex-col gap-2">
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoUpload} disabled={uploadingLogo} className="max-w-[260px] text-sm" />
            {logoUrl && <Button type="button" variant="outline" size="sm" onClick={handleRemoveLogo} disabled={saving}>Usar nombre en su lugar</Button>}
          </div>
        </div>
        {uploadingLogo && <p className="mt-2 text-xs text-neutral-500">Subiendo logo...</p>}
      </div>
    </div>
  );
}
