import test from 'node:test';
import assert from 'node:assert/strict';

const { categoryPath, categoryOptions } = await import('../src/lib/categoryPath.ts');

const cat = (id, name, parentId = null) => ({ id, name, parentId });
const categorias = [
  cat('c', 'Camisas', 'r'),
  cat('r', 'Ropa'),
  cat('z', 'Zapatos'),
  cat('m', 'Manga corta', 'c'),
  cat('h', 'Huérfana', 'no-existe'),
];

test('categoryPath: arma la ruta con los ancestros', () => {
  assert.equal(categoryPath(categorias[1], categorias), 'Ropa');
  assert.equal(categoryPath(categorias[0], categorias), 'Ropa > Camisas');
  assert.equal(categoryPath(categorias[3], categorias), 'Ropa > Camisas > Manga corta');
});

test('categoryPath: si el padre no existe, usa solo el nombre', () => {
  assert.equal(categoryPath(categorias[4], categorias), 'Huérfana');
});

test('categoryOptions: ordena por ruta completa y conserva el id', () => {
  assert.deepEqual(
    categoryOptions(categorias).map((o) => o.label),
    ['Huérfana', 'Ropa', 'Ropa > Camisas', 'Ropa > Camisas > Manga corta', 'Zapatos']
  );
  assert.equal(categoryOptions(categorias).find((o) => o.label === 'Zapatos')?.id, 'z');
});

test('categoryOptions: no modifica la lista original', () => {
  const copia = [...categorias];
  categoryOptions(categorias);
  assert.deepEqual(categorias, copia);
});
