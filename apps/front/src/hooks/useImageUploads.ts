import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { uploadImage } from '@/services/uploads';

interface ImageUploadOptions {
  /** Máximo de imágenes que admite el campo (las ya cargadas cuentan). */
  max: number;
  limitMessage: string;
  errorMessage: string;
  fallbackErrorMessage: string;
}

/**
 * Sube las imágenes elegidas en un `<input type="file" multiple>`, respetando el máximo del campo.
 * Avisa al usuario si se excede el límite o falla alguna subida. Devuelve las URLs nuevas, o una
 * lista vacía si no hubo archivos, se pasó del límite o falló alguna: en esos casos no hay nada que agregar.
 */
export function useImageUploads({ max, limitMessage, errorMessage, fallbackErrorMessage }: ImageUploadOptions) {
  const [uploading, setUploading] = useState(false);

  const upload = async (e: ChangeEvent<HTMLInputElement>, currentCount: number): Promise<string[]> => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return [];
    if (currentCount + files.length > max) {
      alert(limitMessage);
      return [];
    }

    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        urls.push(await uploadImage(file, { errorMessage }));
      }
      return urls;
    } catch (err: any) {
      alert(err.message || fallbackErrorMessage);
      return [];
    } finally {
      setUploading(false);
    }
  };

  return { uploading, upload };
}
