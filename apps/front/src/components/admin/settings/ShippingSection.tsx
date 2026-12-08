'use client';

import React, { useState } from 'react';
import * as settingsApi from '@/services/settings';
import { useSaveAction } from '@/hooks/useSaveAction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { SettingsSectionProps } from './types';

export function ShippingSection({ settings, onSaved }: SettingsSectionProps) {
  const [shipping, setShipping] = useState(settings.shipping);
  const { saving, run } = useSaveAction();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => settingsApi.saveShipping({ type: shipping.type, amount: parseFloat(shipping.amount) }),
      () => onSaved('Envío actualizado correctamente.', { shipping })
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div className="flex flex-col space-y-1">
        <label className="text-sm font-medium text-neutral-700">Tipo de envío</label>
        <select
          className="h-10 w-full rounded-lg border border-neutral-300 px-3 py-2"
          value={shipping.type}
          onChange={e => setShipping({ ...shipping, type: e.target.value })}
        >
          <option value="FIXED">Fijo</option>
          <option value="FREE">Gratis</option>
        </select>
      </div>
      {shipping.type === 'FIXED' && (
        <Input
          label="Monto (Q)"
          type="number"
          step="0.01"
          required
          value={shipping.amount}
          onChange={e => setShipping({ ...shipping, amount: e.target.value })}
        />
      )}
      <Button type="submit" disabled={saving}>Guardar envío</Button>
    </form>
  );
}
