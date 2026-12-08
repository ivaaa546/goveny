import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { normalizeSettings, resolveFooterText, DEFAULT_SETTINGS } = await import('../src/lib/settings.ts');

test('normalizeSettings: sin datos devuelve los valores por defecto', () => {
  const s = normalizeSettings({ shipping: { type: 'FIXED', amount: 30 } });
  assert.equal(s.storeName, DEFAULT_SETTINGS.storeName);
  assert.equal(s.footerTagline, '');
  assert.equal(s.footerCopyright, 'Todos los derechos reservados.');
  assert.deepEqual(s.banners, []);
});

test('resolveFooterText y normalizeSettings: eliminan los textos legados de pago contra entrega y preservan textos personalizados', () => {
  const legacy = normalizeSettings({
    shipping: { type: 'FIXED', amount: 30 },
    footerTagline: 'Tu tienda de confianza con pago contra entrega en toda Guatemala.',
    footerCopyright: 'Todos los derechos reservados. Pago contra entrega garantizado.',
  });
  assert.equal(legacy.footerTagline, '');
  assert.equal(legacy.footerCopyright, 'Todos los derechos reservados.');

  const custom = resolveFooterText({
    footerTagline: 'Envíos rápidos a todo el país.',
    footerCopyright: 'Mi Tienda S.A. Todos los derechos reservados.',
  });
  assert.equal(custom.footerTagline, 'Envíos rápidos a todo el país.');
  assert.equal(custom.footerCopyright, 'Mi Tienda S.A. Todos los derechos reservados.');

  const footerSource = readFileSync(
    resolve(import.meta.dirname, '..', 'src/components/layout/Footer.tsx'),
    'utf8'
  );
  assert.doesNotMatch(footerSource, /Tu tienda de confianza/);
  assert.doesNotMatch(footerSource, /Pago contra entrega garantizado/);
  assert.match(footerSource, /resolveFooterText/);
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
