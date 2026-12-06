import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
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
