import test from 'node:test';
import assert from 'node:assert/strict';

const { projectStock, movementLabel } = await import('../src/lib/inventory.ts');

const item = { stock: 10, reservedStock: 3 };

test('projectStock: aumentar suma al stock físico y recalcula el disponible', () => {
  assert.deepEqual(projectStock(item, 'INCREASE', 5), {
    projectedStock: 15,
    projectedAvailable: 12,
    willConflict: false,
  });
});

test('projectStock: disminuir hasta lo reservado es válido', () => {
  assert.deepEqual(projectStock(item, 'DECREASE', 7), {
    projectedStock: 3,
    projectedAvailable: 0,
    willConflict: false,
  });
});

test('projectStock: dejar el stock por debajo de lo reservado es un conflicto (RN-007)', () => {
  const res = projectStock(item, 'DECREASE', 8);
  assert.equal(res.projectedStock, 2);
  assert.equal(res.projectedAvailable, 0, 'el disponible nunca es negativo');
  assert.equal(res.willConflict, true);
});

test('projectStock: establecer fija el stock sin importar el actual', () => {
  assert.equal(projectStock(item, 'SET', 4).projectedStock, 4);
  assert.equal(projectStock(item, 'SET', 2).willConflict, true);
});

test('movementLabel: etiqueta los tipos conocidos y deja vacío el desconocido', () => {
  assert.equal(movementLabel('AJUSTE_MANUAL'), 'Ajuste Manual');
  assert.equal(movementLabel('SALIDA_PEDIDO'), 'Salida por Despacho');
  assert.equal(movementLabel('LIBERACION_PEDIDO'), 'Liberación por Cancelación');
  assert.equal(movementLabel('OTRO'), '');
});
