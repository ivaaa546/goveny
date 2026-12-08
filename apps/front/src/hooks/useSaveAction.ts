import { useState } from 'react';

/**
 * Ejecuta una acción de guardado: marca `saving` mientras corre, avisa con `alert` si falla y
 * llama a `onSuccess` si termina bien. Evita repetir el try/catch/finally en cada formulario.
 */
export function useSaveAction() {
  const [saving, setSaving] = useState(false);

  const run = async (action: () => Promise<unknown>, onSuccess: () => void) => {
    setSaving(true);
    try {
      await action();
      onSuccess();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return { saving, run };
}
