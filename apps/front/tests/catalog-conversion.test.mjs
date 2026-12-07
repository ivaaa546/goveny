import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

test('catalog logic: hasAvailableStock, getDiscountPercent, filterAndSortCatalog, parseCatalogSort', async () => {
  const mod = await import('../src/lib/catalog.ts');
  const { hasAvailableStock, getDiscountPercent, filterAndSortCatalog, parseCatalogSort } = mod;

  assert.equal(parseCatalogSort(undefined), 'featured');
  assert.equal(parseCatalogSort('invalid'), 'featured');
  assert.equal(parseCatalogSort('price_asc'), 'price_asc');
  assert.equal(parseCatalogSort('price_desc'), 'price_desc');
  assert.equal(parseCatalogSort('discount'), 'discount');

  assert.equal(getDiscountPercent(349, 410), 15);
  assert.equal(getDiscountPercent(100, 100), null);
  assert.equal(getDiscountPercent(100, 80), null);
  assert.equal(getDiscountPercent(100, undefined), null);

  const sample = [
    {
      id: 'p1',
      name: 'Simple Carisimo',
      slug: 'simple-carisimo',
      price: '500.00',
      previousPrice: undefined,
      stock: 10,
      featured: false,
    },
    {
      id: 'p2',
      name: 'Oferta Barata',
      slug: 'oferta-barata',
      price: '150.00',
      previousPrice: '200.00', // 25% off
      stock: 4,
      featured: false,
    },
    {
      id: 'p3',
      name: 'Agotado Destacado',
      slug: 'agotado-destacado',
      price: '100.00',
      previousPrice: '200.00', // 50% off, out of stock
      stock: 0,
      featured: true,
    },
    {
      id: 'p4',
      name: 'Con Variantes',
      slug: 'con-variantes',
      price: '300.00',
      previousPrice: '350.00', // 14% off
      stock: 0,
      featured: true,
      variants: [
        { id: 'v1', name: 'S', price: '280.00', stock: 0, status: 'ACTIVE' },
        { id: 'v2', name: 'M', price: '260.00', stock: 5, status: 'ACTIVE' },
        { id: 'v3', name: 'L', price: '120.00', stock: 8, status: 'INACTIVE' },
      ],
    },
    {
      id: 'p5',
      name: 'Variantes Sin Stock',
      slug: 'variantes-sin-stock',
      price: '220.00',
      stock: 10,
      featured: false,
      variants: [
        { id: 'v4', name: 'Rojo', price: '220.00', stock: 0, status: 'ACTIVE' },
      ],
    },
  ];

  assert.equal(hasAvailableStock(sample[0]), true);
  assert.equal(hasAvailableStock(sample[2]), false);
  assert.equal(hasAvailableStock(sample[3]), true);
  assert.equal(hasAvailableStock(sample[4]), false);

  const originalOrder = sample.map((p) => p.id);

  // Filter: inStockOnly
  const inStock = filterAndSortCatalog(sample, { inStockOnly: true });
  assert.deepEqual(inStock.map((p) => p.id), ['p4', 'p2', 'p1']);
  assert.deepEqual(sample.map((p) => p.id), originalOrder, 'must not mutate input');

  // Filter: onSaleOnly + inStockOnly
  const deals = filterAndSortCatalog(sample, { inStockOnly: true, onSaleOnly: true });
  assert.deepEqual(deals.map((p) => p.id), ['p4', 'p2']);

  // Sort: price_asc (uses min active in-stock variant price 260 for p4)
  const asc = filterAndSortCatalog(sample, { inStockOnly: true, sort: 'price_asc' });
  assert.deepEqual(asc.map((p) => p.id), ['p2', 'p4', 'p1']);

  // Sort: price_desc
  const desc = filterAndSortCatalog(sample, { inStockOnly: true, sort: 'price_desc' });
  assert.deepEqual(desc.map((p) => p.id), ['p1', 'p4', 'p2']);

  // Sort: discount (highest % first among in-stock, out of stock still ordered accurately)
  const byDiscount = filterAndSortCatalog(sample, { inStockOnly: true, sort: 'discount' });
  assert.deepEqual(byDiscount.map((p) => p.id), ['p2', 'p4', 'p1']);
});

test('catalog UI: productos and categorias wire CatalogBrowser with URL filters and sort', () => {
  const productsPage = read('src/app/(store)/productos/page.tsx');
  const categoryPage = read('src/app/(store)/categorias/[categorySlug]/page.tsx');
  const browser = read('src/components/features/CatalogBrowser.tsx');

  assert.match(productsPage, /CatalogBrowser/);
  assert.match(categoryPage, /CatalogBrowser/);
  assert.match(browser, /filterAndSortCatalog/);
  assert.match(browser, /Solo en stock/);
  assert.match(browser, /En oferta/);
  assert.match(browser, /Precio: menor a mayor/);
  assert.match(browser, /Precio: mayor a menor/);
  assert.match(browser, /Mayor descuento/);
});

test('ProductCard: shows percentage discount badge, stock status, and QuickAddButton', () => {
  const card = read('src/components/features/ProductCard.tsx');
  const quickAdd = read('src/components/features/QuickAddButton.tsx');

  assert.match(card, /getDiscountPercent/);
  assert.match(card, /-\$\{discountPercent\}%/);
  assert.match(card, /QuickAddButton/);
  assert.match(quickAdd, /useCartStore/);
  assert.match(quickAdd, /trackMetaEvent\('AddToCart'/);
  assert.match(quickAdd, /Ver opciones/);
});

test('home showcase: caps to 12 curated products prioritized by stock, featured, and discount', async () => {
  const { selectHomeShowcase } = await import('../src/lib/catalog.ts');
  const homePage = read('src/app/(store)/page.tsx');

  const items = Array.from({ length: 16 }, (_, i) => ({
    id: `item-${i + 1}`,
    price: '100.00',
    previousPrice: i === 5 ? '200.00' : i === 8 ? '125.00' : undefined,
    stock: i === 0 ? 0 : 5,
    featured: i === 12,
  }));

  const curated = selectHomeShowcase(items, 12);
  assert.equal(curated.length, 12);
  assert.equal(curated[0].id, 'item-13'); // featured & in stock
  assert.equal(curated[1].id, 'item-6');  // 50% discount
  assert.equal(curated[2].id, 'item-9');  // 20% discount
  assert.equal(curated.some((p) => p.id === 'item-1'), false); // out of stock pushed out of top 12

  assert.match(homePage, /selectHomeShowcase\(products, 12\)/);
  assert.match(homePage, /Destacados y ofertas/);
});
