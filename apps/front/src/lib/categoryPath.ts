import type { Category } from '@/types';

/** Ruta jerárquica de una categoría, p. ej. "Ropa > Camisas". */
export function categoryPath(cat: Category, all: Category[]): string {
  if (!cat.parentId) return cat.name;
  const parent = all.find((c) => c.id === cat.parentId);
  if (!parent) return cat.name;
  return `${categoryPath(parent, all)} > ${cat.name}`;
}

/** Opciones para un selector de categoría: ruta completa como etiqueta, ordenadas alfabéticamente. */
export function categoryOptions(categories: Category[]): Array<{ id: string; label: string }> {
  return categories
    .map((c) => ({ id: c.id, label: categoryPath(c, categories) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
