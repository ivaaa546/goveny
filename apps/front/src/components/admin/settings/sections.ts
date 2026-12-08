export type SettingsSectionId = 'identity' | 'shipping' | 'banners' | 'quick-links' | 'footer' | 'tracking';

export interface SettingsSectionInfo {
  id: SettingsSectionId;
  path: string;
  label: string;
  description: string;
}

export const sectionGroups: Array<{ label: string; items: SettingsSectionInfo[] }> = [
  {
    label: 'General',
    items: [
      { id: 'identity', path: 'identidad', label: 'Tienda', description: 'Nombre, logo y presencia principal de la tienda.' },
      { id: 'shipping', path: 'envio', label: 'Envío', description: 'Costo y modalidad de envío para el checkout.' },
    ],
  },
  {
    label: 'Contenido',
    items: [
      { id: 'banners', path: 'portada', label: 'Portada', description: 'Campañas visuales que aparecen en la página principal.' },
      { id: 'quick-links', path: 'enlaces-rapidos', label: 'Navegación', description: 'Accesos rápidos debajo del buscador.' },
      { id: 'footer', path: 'footer', label: 'Pie de página', description: 'Texto descriptivo y legal del footer.' },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { id: 'tracking', path: 'meta-pixel', label: 'Meta Pixel', description: 'Seguimiento de eventos de anuncios y conversiones.' },
    ],
  },
];

export const allSections = sectionGroups.flatMap((group) => group.items);
