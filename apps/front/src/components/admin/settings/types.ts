import type { AdminSettingsData } from '@/lib/settings';

/** Contrato común de cada sección: parte de los ajustes cargados y avisa al guardar. */
export interface SettingsSectionProps {
  settings: AdminSettingsData;
  /** `patch` actualiza los ajustes en memoria para que, al volver a la sección, se vea lo guardado. */
  onSaved: (message: string, patch: Partial<AdminSettingsData>) => void;
}
