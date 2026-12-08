'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as settingsApi from '@/services/settings';
import { Button } from '@/components/ui/Button';
import { normalizeSettings, type AdminSettingsData, type RawSettings } from '@/lib/settings';
import { allSections, type SettingsSectionId } from './settings/sections';
import { SettingsNav } from './settings/SettingsNav';
import { IdentitySection } from './settings/IdentitySection';
import { ShippingSection } from './settings/ShippingSection';
import { BannersSection } from './settings/BannersSection';
import { QuickLinksSection } from './settings/QuickLinksSection';
import { FooterSection } from './settings/FooterSection';
import { TrackingSection } from './settings/TrackingSection';
import type { SettingsSectionProps } from './settings/types';

export type { SettingsSectionId } from './settings/sections';

const sectionComponents: Record<SettingsSectionId, React.ComponentType<SettingsSectionProps>> = {
  identity: IdentitySection,
  shipping: ShippingSection,
  banners: BannersSection,
  'quick-links': QuickLinksSection,
  footer: FooterSection,
  tracking: TrackingSection,
};

export default function AdminSettings({ section }: { section: SettingsSectionId }) {
  const router = useRouter();
  const [settings, setSettings] = useState<AdminSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const currentSection = allSections.find((item) => item.id === section) ?? allSections[0];
  const ActiveSection = sectionComponents[currentSection.id];

  const showSaved = (message: string) => {
    setSaveMessage(message);
    window.setTimeout(() => setSaveMessage(''), 3500);
  };

  const loadSettings = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const raw = await settingsApi.getSettings<RawSettings>();
      setSettings(normalizeSettings(raw));
    } catch (err: any) {
      setLoadError(err?.message || 'No se pudieron cargar los ajustes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaved = (message: string, patch: Partial<AdminSettingsData>) => {
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
    showSaved(message);
  };

  if (loading) return <div>Cargando ajustes...</div>;

  if (loadError || !settings) {
    return (
      <div className="max-w-2xl space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h1 className="text-2xl font-bold">No se pudo cargar la configuración</h1>
        <p className="text-sm">{loadError}</p>
        <Button type="button" onClick={loadSettings}>Reintentar</Button>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-sm text-neutral-500">Administración / <span className="font-medium text-primary">Configuración</span></p>
        <h1 className="text-3xl font-bold text-primary">Configuración</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">
          Administra los datos, contenido público, envío y medición de tu tienda desde un solo lugar.
        </p>
      </div>

      {saveMessage && (
        <div role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {saveMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <SettingsNav activeSection={section} onNavigate={(path) => router.push(`/admin/configuracion/${path}`)} />

        <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 p-6 md:p-8">
            <p className="text-sm text-neutral-500">Configuración / <span className="font-medium text-primary">{currentSection.label}</span></p>
            <h2 className="mt-3 text-2xl font-bold text-primary">{currentSection.label}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">{currentSection.description}</p>
          </div>

          <div className="p-6 md:p-8">
            <ActiveSection key={currentSection.id} settings={settings} onSaved={handleSaved} />
          </div>
        </section>
      </div>
    </div>
  );
}
