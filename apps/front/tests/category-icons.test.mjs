import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

test('categoryIcons helper: encodes, parses, and validates curated icon keys without breaking image URLs', async () => {
  const {
    CATEGORY_ICONS,
    encodeCategoryIcon,
    parseCategoryIconKey,
    isCustomCategoryImageUrl,
  } = await import('../src/lib/categoryIcons.ts');

  assert.ok(Array.isArray(CATEGORY_ICONS) && CATEGORY_ICONS.length >= 16);
  assert.equal(encodeCategoryIcon('shirt'), 'icon:shirt');
  assert.equal(encodeCategoryIcon('smartphone'), 'icon:smartphone');
  assert.equal(encodeCategoryIcon(''), null);
  assert.equal(encodeCategoryIcon(null), null);
  assert.equal(encodeCategoryIcon('unknown-icon-xyz'), null);

  assert.equal(parseCategoryIconKey('icon:shirt'), 'shirt');
  assert.equal(parseCategoryIconKey('icon:unknown-icon-xyz'), null);
  assert.equal(parseCategoryIconKey('https://res.cloudinary.com/demo/image.png'), null);
  assert.equal(parseCategoryIconKey(null), null);

  assert.equal(isCustomCategoryImageUrl('https://res.cloudinary.com/demo/image.png'), true);
  assert.equal(isCustomCategoryImageUrl('/banners/cat.png'), true);
  assert.equal(isCustomCategoryImageUrl('icon:shirt'), false);
  assert.equal(isCustomCategoryImageUrl(null), false);
});

test('category icons UI: Admin picker saves imageUrl and Storefront renders CategoryIcon', () => {
  const adminCategories = read('src/app/admin/categorias/page.tsx');
  const homePage = read('src/app/(store)/page.tsx');
  const catalogBrowser = read('src/components/features/CatalogBrowser.tsx');
  const navbarCats = read('src/components/layout/NavbarCategories.tsx');
  const mobileNav = read('src/components/layout/MobileNav.tsx');
  const categoryIcon = read('src/components/ui/CategoryIcon.tsx');
  const categoryCarousel = read('src/components/features/CategoryCarousel.tsx');

  assert.match(categoryIcon, /export const CategoryIcon/);
  assert.match(categoryCarousel, /<Link[\s\S]*?rounded-lg/);
  assert.match(categoryCarousel, /<Link[\s\S]*?min-h-\[44px\]/);
  assert.match(categoryCarousel, /<button[\s\S]*?rounded-full/);
  assert.match(categoryCarousel, /<CategoryIcon/);
  assert.match(homePage, /<CategoryCarousel/);
  assert.match(adminCategories, /CATEGORY_ICONS/);
  assert.match(adminCategories, /encodeCategoryIcon/);
  assert.match(adminCategories, /imageUrl:/);
  assert.match(adminCategories, /<CategoryIcon/);

  assert.doesNotMatch(homePage, /<CategoryIcon/);
  assert.match(catalogBrowser, /<CategoryIcon/);
  assert.match(navbarCats, /<CategoryIcon/);
  assert.match(mobileNav, /<CategoryIcon/);
});
