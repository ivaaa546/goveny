export const ICON_PREFIX = 'icon:';

export const CATEGORY_ICONS = [
  { key: 'shirt', label: 'Ropa' },
  { key: 'footprints', label: 'Calzado' },
  { key: 'watch', label: 'Relojes' },
  { key: 'gem', label: 'Joyería' },
  { key: 'shopping-bag', label: 'Bolsos' },
  { key: 'glasses', label: 'Lentes' },
  { key: 'smartphone', label: 'Celulares' },
  { key: 'laptop', label: 'Computación' },
  { key: 'headphones', label: 'Audio' },
  { key: 'camera', label: 'Fotografía' },
  { key: 'gamepad-2', label: 'Gaming' },
  { key: 'tv', label: 'Electrónica' },
  { key: 'home', label: 'Hogar' },
  { key: 'lamp', label: 'Iluminación' },
  { key: 'sofa', label: 'Muebles' },
  { key: 'utensils', label: 'Cocina' },
  { key: 'sparkles', label: 'Belleza' },
  { key: 'heart', label: 'Salud' },
  { key: 'dumbbell', label: 'Deportes' },
  { key: 'bike', label: 'Movilidad' },
  { key: 'baby', label: 'Bebés' },
  { key: 'paw-print', label: 'Mascotas' },
  { key: 'book-open', label: 'Oficina' },
  { key: 'wrench', label: 'Herramientas' },
  { key: 'car', label: 'Automotriz' },
  { key: 'gift', label: 'Regalos' },
  { key: 'tag', label: 'Ofertas' },
  { key: 'package', label: 'General' },
] as const;

export type CategoryIconKey = (typeof CATEGORY_ICONS)[number]['key'];

const VALID_ICON_KEYS = new Set<string>(CATEGORY_ICONS.map((entry) => entry.key));

export function parseCategoryIconKey(imageUrl?: string | null): CategoryIconKey | null {
  if (!imageUrl || !imageUrl.startsWith(ICON_PREFIX)) return null;
  const rawKey = imageUrl.slice(ICON_PREFIX.length).trim();
  return VALID_ICON_KEYS.has(rawKey) ? (rawKey as CategoryIconKey) : null;
}

export function encodeCategoryIcon(key?: string | null): string | null {
  if (!key) return null;
  const trimmed = key.trim();
  if (!VALID_ICON_KEYS.has(trimmed)) return null;
  return `${ICON_PREFIX}${trimmed}`;
}

export function isCustomCategoryImageUrl(imageUrl?: string | null): boolean {
  if (!imageUrl) return false;
  const trimmed = imageUrl.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}
