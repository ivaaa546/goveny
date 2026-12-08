import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

test('T-034: carrito actualiza datos vigentes y limita cantidades al stock conocido', () => {
  const source = read('src/store/useCartStore.ts');
  assert.match(source, /price: newItem\.price/);
  assert.match(source, /stock: newItem\.stock/);
  assert.match(source, /imageUrl: newItem\.imageUrl/);
  assert.match(source, /Math\.min\(existingItem\.quantity \+ newItem\.quantity, newItem\.stock\)/);
  assert.match(source, /persist\(/);
});

test('T-034: checkout concilia productos y settings antes de crear pedido', () => {
  const source = read('src/app/(store)/checkout/page.tsx');
  // La conciliación consulta productos y settings vigentes a través de la capa de servicios
  assert.match(source, /getProductsByIds\(idsParam\)/);
  assert.match(source, /getSettings<\{ shipping: \{ type: string; amount: number \| string \} \}>\(\)/);
  assert.match(read('src/services/products.ts'), /`\/products\?ids=\$\{idsParam\}`/);
  assert.match(read('src/services/settings.ts'), /fetcher<T>\('\/settings'\)/);
  assert.match(source, /setRequiresReconfirmation\(true\)/);
  assert.match(source, /No se pudo validar el carrito con datos vigentes del servidor/);
  assert.match(source, /sessionStorage\.setItem\('last-confirmed-order'/);
  assert.match(source, /orderCreatedRef\.current = true;\s*clearCart\(\)/);
  assert.match(source, /items\.length === 0 && !orderCreatedRef\.current/);
});

test('T-034: confirmación no confía solo en URL y deduplica Meta Purchase', () => {
  const source = read('src/app/(store)/checkout/exito/page.tsx');
  assert.match(source, /sessionStorage\.getItem\('last-confirmed-order'\)/);
  assert.match(source, /orderData\.orderNumber !== orderParam/);
  assert.match(source, /meta-purchase-tracked-/);
  assert.match(source, /trackMetaEvent\('Purchase'/);
  assert.match(source, /Tu pedido llegará en 1 a 3 días hábiles/);
});

test('T-034: configuración administrativa libera loading y ofrece reintento ante fallo', () => {
  const source = read('src/components/admin/SettingsPage.tsx');
  assert.match(source, /finally \{\s*setLoading\(false\);\s*\}/);
  assert.match(source, /No se pudo cargar la configuración/);
  assert.match(source, /onClick=\{loadSettings\}/);
});

test('T-012, T-013: soporte de variantes en carrito, selector de producto y checkout', () => {
  const cartSource = read('src/store/useCartStore.ts');
  assert.match(cartSource, /variantId\?: string/);
  assert.match(cartSource, /variantName\?: string/);
  assert.match(cartSource, /item\.variantId \? `\$\{item\.productId\}-\$\{item\.variantId\}` : item\.productId/);

  const viewSource = read('src/components/features/ProductClientView.tsx');
  assert.match(viewSource, /product\.variants/);
  assert.match(viewSource, /selectedVariantId/);
  assert.match(viewSource, /Por favor selecciona una variante para poder comprar/);

  const checkoutSource = read('src/app/(store)/checkout/page.tsx');
  assert.match(checkoutSource, /\.\.\.\(i\.variantId \? \{ variantId: i\.variantId \} : \{\}\)/);
});

test('checkout: selector de método de pago muestra Pago contra entrega sin la palabra garantizado', () => {
  const source = read('src/app/(store)/checkout/page.tsx');
  assert.doesNotMatch(source, /Pago contra entrega garantizado/);
  assert.match(source, /type="radio"/);
  assert.match(source, /value="CASH_ON_DELIVERY"/);
  assert.match(source, /paymentMethod === 'CASH_ON_DELIVERY'/);
  assert.match(source, /<span>Pago contra entrega<\/span>/);
});
