import test from 'node:test';
import assert from 'node:assert/strict';

const { normalizeSettings, DEFAULT_SETTINGS } = await import('../src/lib/settings.ts');

test('normalizeSettings: sin datos devuelve los valores por defecto', () => {
  const s = normalizeSettings({ shipping: { type: 'FIXED', amount: 30 } });
  assert.equal(s.storeName, DEFAULT_SETTINGS.storeName);
  assert.equal(s.footerTagline, DEFAULT_SETTINGS.footerTagline);
  assert.deepEqual(s.banners, []);
});

test('normalizeSettings: el monto de envío se convierte a texto', () => {
  const s = normalizeSettings({ shipping: { type: 'FIXED', amount: 45.5 } });
  assert.equal(s.shipping.amount, '45.5');
  assert.equal(s.shipping.type, 'FIXED');
});

test('normalizeSettings: usa el banner legacy si no hay arreglo de banners', () => {
  const banner = { imageUrl: '/a.png', text: 't', linkUrl: '/x' };
  const s = normalizeSettings({ shipping: { type: 'FREE', amount: 0 }, banner });
  assert.deepEqual(s.banners, [banner]);
});

test('normalizeSettings: el arreglo de banners tiene prioridad sobre el legacy', () => {
  const banners = [{ imageUrl: '/b.png', text: null, linkUrl: null }];
  const s = normalizeSettings({
    shipping: { type: 'FREE', amount: 0 },
    banners,
    banner: { imageUrl: '/a.png' },
  });
  assert.deepEqual(s.banners, banners);
});
