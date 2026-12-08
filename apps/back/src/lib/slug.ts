/** Convierte un nombre en un slug de URL: minúsculas, solo [a-z0-9] separados por guiones. */
export function slugify(nombre: string): string {
  return nombre
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}
