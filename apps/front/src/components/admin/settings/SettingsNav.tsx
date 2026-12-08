import React from 'react';
import Link from 'next/link';
import { allSections, sectionGroups, type SettingsSectionId } from './sections';

interface SettingsNavProps {
  activeSection: SettingsSectionId;
  /** Navegación desde el selector móvil; los enlaces de escritorio usan `Link`. */
  onNavigate: (path: string) => void;
}

export function SettingsNav({ activeSection, onNavigate }: SettingsNavProps) {
  return (
    <aside
      className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm lg:sticky lg:top-28 lg:self-start"
      aria-label="Secciones de configuración"
    >
      <div className="lg:hidden">
        <label htmlFor="settings-section" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Sección
        </label>
        <select
          id="settings-section"
          value={activeSection}
          onChange={(event) => {
            const nextSection = allSections.find((item) => item.id === event.target.value);
            if (nextSection) onNavigate(nextSection.path);
          }}
          className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900"
        >
          {sectionGroups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.items.map((section) => (
                <option key={section.id} value={section.id}>{section.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="hidden space-y-4 lg:block">
        {sectionGroups.map((group) => (
          <div key={group.label} className="border-t border-dotted border-neutral-300 pt-4 first:border-t-0 first:pt-0">
            <div className="mb-2 flex items-center gap-3 px-2 text-sm font-semibold text-neutral-400">
              <span>{group.label}</span>
              <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              {group.items.map((item) => {
                const active = activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={`/admin/configuracion/${item.path}`}
                    aria-current={active ? 'page' : undefined}
                    className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                      active
                        ? 'border border-neutral-300 bg-neutral-100 text-neutral-950 shadow-sm'
                        : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-950'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
