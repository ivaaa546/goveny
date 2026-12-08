import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = join(root, 'src');

function archivos(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return archivos(ruta);
    return /\.(ts|tsx)$/.test(nombre) ? [ruta] : [];
  });
}

test('capa de servicios: solo services/ conoce el cliente HTTP y los endpoints de la API', () => {
  const infractores = archivos(src)
    .filter((ruta) => !relative(src, ruta).startsWith('services'))
    .filter((ruta) => /\bfetcher\b/.test(readFileSync(ruta, 'utf8')))
    .map((ruta) => relative(root, ruta));

  assert.deepEqual(
    infractores,
    [],
    `Estos archivos llaman a fetcher directo; deben usar un servicio por recurso: ${infractores.join(', ')}`
  );
});

test('capa de servicios: la subida de imágenes vive solo en services/uploads', () => {
  const infractores = archivos(src)
    .filter((ruta) => relative(src, ruta) !== join('services', 'uploads.ts'))
    .filter((ruta) => readFileSync(ruta, 'utf8').includes('/admin/uploads'))
    .map((ruta) => relative(root, ruta));

  assert.deepEqual(infractores, [], `Estos archivos suben imágenes por su cuenta: ${infractores.join(', ')}`);
});

test('capa de servicios: cada recurso expone sus operaciones en su propio módulo', () => {
  const esperado = {
    'products.ts': ['listProducts', 'getProductBySlug', 'adminCreateProduct', 'adminDeleteVariant'],
    'categories.ts': ['listCategories', 'adminListCategories', 'setCategoryStatus'],
    'orders.ts': ['createOrder', 'adminGetOrder', 'cancelOrder', 'returnOrder'],
    'inventory.ts': ['listInventory', 'listInventoryMovements', 'adjustInventory'],
    'settings.ts': ['getSettings', 'saveStoreName', 'saveQuickLinks'],
    'auth.ts': ['login'],
  };
  for (const [archivo, funciones] of Object.entries(esperado)) {
    const codigo = readFileSync(join(src, 'services', archivo), 'utf8');
    for (const nombre of funciones) {
      assert.match(codigo, new RegExp(`export const ${nombre}\\b`), `${archivo} debe exportar ${nombre}`);
    }
  }
});
