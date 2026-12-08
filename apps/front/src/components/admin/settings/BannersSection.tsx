'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { uploadImage } from '@/services/uploads';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { SettingsBanner } from '@/lib/settings';
import type { SettingsSectionProps } from './types';

export function BannersSection({ settings, onSaved }: SettingsSectionProps) {
  const [banners, setBanners] = useState<SettingsBanner[]>(settings.banners);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const { saving, run } = useSaveAction();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      // Se descartan las campañas sin imagen
      () => settingsApi.saveBanners(banners.filter((b) => b.imageUrl)),
      () => onSaved('Campañas actualizadas correctamente.', { banners })
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingIdx(idx);
    try {
      const url = await uploadImage(file);
      setBanners((prev) => prev.map((b, i) => (i === idx ? { ...b, imageUrl: url } : b)));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingIdx(null);
    }
  };

  const addBanner = () => setBanners([...banners, { imageUrl: '', text: '', linkUrl: '' }]);
  const removeBanner = (idx: number) => setBanners(banners.filter((_, i) => i !== idx));
  const updateField = (idx: number, field: 'text' | 'linkUrl', value: string) =>
    setBanners(banners.map((b, i) => (i === idx ? { ...b, [field]: value } : b)));

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-neutral-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-primary">Campañas de la portada</h3>
          <p className="mt-1 text-sm leading-relaxed text-neutral-600">Cada campaña puede tener una imagen, un título y un enlace a cualquier categoría o producto. La portada muestra una campaña principal y hasta dos campañas adicionales al lado. Con varias, el cliente puede cambiar la principal usando las flechas. No cambian automáticamente. Para aprovechar el espacio, utiliza imágenes horizontales de aproximadamente 2:1.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addBanner}>+ Añadir campaña</Button>
      </div>

      {banners.map((banner, idx) => (
        <div key={idx} className="p-4 border border-neutral-200 bg-neutral-50 rounded-xl relative">
          <button
            type="button"
            onClick={() => removeBanner(idx)}
            className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm font-bold bg-red-100 px-2 py-1 rounded"
          >
            Eliminar
          </button>

          <h3 className="font-semibold text-neutral-700 mb-4">Campaña #{idx + 1}</h3>

          <div className="space-y-4">
            <Input
              label="Texto del Banner (opcional)"
              value={banner.text || ''}
              onChange={e => updateField(idx, 'text', e.target.value)}
              placeholder="Ej. ¡Gran Venta!"
            />
            <Input
              label="Enlace (URL, opcional)"
              value={banner.linkUrl || ''}
              onChange={e => updateField(idx, 'linkUrl', e.target.value)}
              placeholder="Ej. /productos?category=verano"
            />

            <div className="flex flex-col space-y-2 pt-2">
              <label className="text-sm font-medium text-neutral-700">Imagen de fondo</label>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, idx)} disabled={uploadingIdx === idx} />
              {uploadingIdx === idx && <span className="text-xs text-neutral-500">Subiendo imagen...</span>}
              {banner.imageUrl && (
                <div className="mt-2 relative h-32 bg-neutral-100 border rounded overflow-hidden">
                  <img src={banner.imageUrl} alt={`Slide ${idx + 1}`} className="h-full w-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {banners.length === 0 && (
        <p className="text-neutral-500 italic text-sm">No hay banners configurados. Agrega uno.</p>
      )}

      <div className="pt-4 border-t border-neutral-200">
        <Button type="submit" disabled={saving || uploadingIdx !== null}>Guardar campañas</Button>
      </div>
    </form>
  );
}
