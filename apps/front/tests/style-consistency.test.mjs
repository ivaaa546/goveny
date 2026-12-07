import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const srcDir = resolve(root, 'src');

function collectSourceFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(tsx?|css)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

const sourceFiles = collectSourceFiles(srcDir);

function findMatches(regex) {
  const hits = [];
  for (const file of sourceFiles) {
    const rel = relative(root, file);
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      if (regex.test(line)) {
        hits.push(`${rel}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
  return hits;
}

test('styles: single neutral-* scale with no gray-* or zinc-* utilities', () => {
  const hits = findMatches(/\b(?:bg|text|border|ring|divide|from|via|to|placeholder|outline|decoration|accent|fill|stroke|file:bg|file:text)-(?:gray|zinc)-\d{2,3}\b/);
  assert.deepEqual(hits, [], `Found non-neutral gray/zinc classes:\n${hits.join('\n')}`);
});

test('styles: bounded semantic palette forbids blue-* and green-* utilities', () => {
  const hits = findMatches(/\b(?:bg|text|border|ring|divide|from|via|to|outline|fill|stroke)-(?:blue|green)-\d{2,3}\b/);
  assert.deepEqual(hits, [], `Found disallowed blue/green classes:\n${hits.join('\n')}`);
});

test('styles: no Tailwind v4 or uninstalled tailwindcss-animate no-op classes', () => {
  const hits = findMatches(/\b(?:shadow-xs|shadow-2xs|backdrop-blur-xs|animate-in|fade-in|zoom-in(?:-95)?|slide-in-from-top-\d)\b/);
  assert.deepEqual(hits, [], `Found invalid Tailwind v3 no-op classes:\n${hits.join('\n')}`);
});

test('styles: Badge primitive distinguishes semantic variants', () => {
  const badgeSource = readFileSync(resolve(srcDir, 'components/ui/BadgeCard.tsx'), 'utf8');
  assert.match(badgeSource, /success:\s*'[^']*emerald-/);
  assert.match(badgeSource, /warning:\s*'[^']*amber-/);
  assert.match(badgeSource, /danger:\s*'[^']*red-/);
  assert.match(badgeSource, /default:\s*'[^']*neutral-/);
});

test('styles: storefront routes use .store-shell and admin product forms align width', () => {
  const cartPage = readFileSync(resolve(srcDir, 'app/(store)/carrito/page.tsx'), 'utf8');
  const successPage = readFileSync(resolve(srcDir, 'app/(store)/checkout/exito/page.tsx'), 'utf8');
  const newProductPage = readFileSync(resolve(srcDir, 'app/admin/productos/nuevo/page.tsx'), 'utf8');
  const editProductPage = readFileSync(resolve(srcDir, 'app/admin/productos/editar/[id]/page.tsx'), 'utf8');
  const inventoryPage = readFileSync(resolve(srcDir, 'app/admin/inventario/page.tsx'), 'utf8');

  assert.match(cartPage, /store-shell/);
  assert.match(successPage, /store-shell/);
  assert.match(newProductPage, /max-w-3xl/);
  assert.match(editProductPage, /max-w-3xl/);
  assert.doesNotMatch(inventoryPage, /min-h-10/);
});

test('styles: design docs reflect Geist font and bounded semantic palette', () => {
  const designMd = readFileSync(resolve(root, 'DESIGN.md'), 'utf8');
  const designJson = readFileSync(resolve(root, '.impeccable/design.json'), 'utf8');

  assert.match(designMd, /geist\/font\/sans/);
  assert.match(designMd, /emerald/i);
  assert.match(designMd, /amber/i);
  assert.doesNotMatch(designJson, /Inter,sans-serif|Inter headings/);
});

test('styles: GeistSans and GeistMono are wired in RootLayout and tailwind.config.ts', () => {
  const layout = readFileSync(resolve(srcDir, 'app/layout.tsx'), 'utf8');
  const tailwindConfig = readFileSync(resolve(root, 'tailwind.config.ts'), 'utf8');

  assert.match(layout, /GeistMono/);
  assert.match(layout, /GeistSans\.variable/);
  assert.match(layout, /GeistMono\.variable/);
  assert.match(tailwindConfig, /--font-geist-sans/);
  assert.match(tailwindConfig, /--font-geist-mono/);
});

test('styles: unified typography scale forbids font-extrabold and font-black', () => {
  const hits = findMatches(/\b(?:font-extrabold|font-black)\b/);
  assert.deepEqual(hits, [], `Found inconsistent heavy font weights:\n${hits.join('\n')}`);
});

test('styles: shared Button and Select primitives are adopted across cart, drawer, PDP, checkout, and admin product forms', () => {
  const selectPrimitive = readFileSync(resolve(srcDir, 'components/ui/Select.tsx'), 'utf8');
  const cartPage = readFileSync(resolve(srcDir, 'app/(store)/carrito/page.tsx'), 'utf8');
  const cartDrawer = readFileSync(resolve(srcDir, 'components/layout/CartDrawer.tsx'), 'utf8');
  const addToCart = readFileSync(resolve(srcDir, 'components/features/AddToCartButton.tsx'), 'utf8');
  const shareBtn = readFileSync(resolve(srcDir, 'components/features/ShareProductButton.tsx'), 'utf8');
  const checkoutPage = readFileSync(resolve(srcDir, 'app/(store)/checkout/page.tsx'), 'utf8');
  const newProductPage = readFileSync(resolve(srcDir, 'app/admin/productos/nuevo/page.tsx'), 'utf8');
  const editProductPage = readFileSync(resolve(srcDir, 'app/admin/productos/editar/[id]/page.tsx'), 'utf8');

  assert.match(selectPrimitive, /export const Select/);
  assert.match(cartPage, /<Button[^>]*>Finalizar compra<\/Button>/);
  assert.match(cartDrawer, /import \{ Button \} from ['"]@\/components\/ui\/Button['"]/);
  assert.doesNotMatch(addToCart, /rounded-xl shadow-md/);
  assert.match(shareBtn, /import \{ Button \} from ['"]@\/components\/ui\/Button['"]/);
  assert.match(checkoutPage, /<Select[\s\S]*name="department"/);
  assert.match(newProductPage, /<Select/);
  assert.match(editProductPage, /<Select/);
});

test('hygiene: dead styling artifacts are removed and admin dashboard aliases Lucide Image icon', () => {
  assert.equal(existsSync(resolve(srcDir, 'components/layout/CategoryMenu.tsx')), false);
  assert.equal(existsSync(resolve(srcDir, 'app/fonts/GeistVF.woff')), false);
  assert.equal(existsSync(resolve(srcDir, 'app/fonts/GeistMonoVF.woff')), false);

  const badgeCard = readFileSync(resolve(srcDir, 'components/ui/BadgeCard.tsx'), 'utf8');
  assert.doesNotMatch(badgeCard, /export const Card\b/);

  const adminDash = readFileSync(resolve(srcDir, 'app/admin/page.tsx'), 'utf8');
  assert.match(adminDash, /Image as ImageIcon/);
  assert.doesNotMatch(adminDash, /<Image\s+className=/);
});

test('hygiene: core storefront media components use next/image instead of raw img tags', () => {
  const storefrontMediaFiles = [
    'components/layout/Navbar.tsx',
    'components/layout/MobileNav.tsx',
    'components/features/ProductCard.tsx',
    'components/features/SearchBar.tsx',
    'components/layout/CartDrawer.tsx',
    'app/(store)/carrito/page.tsx',
  ];

  for (const rel of storefrontMediaFiles) {
    const src = readFileSync(resolve(srcDir, rel), 'utf8');
    assert.match(src, /from ['"]next\/image['"]/, `${rel} should import next/image`);
    assert.doesNotMatch(src, /<img\b/, `${rel} should not render raw <img> tags`);
  }
});
