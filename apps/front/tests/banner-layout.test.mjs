import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

test('banner helper: selects secondary cards cleanly for 0, 1, 2, 3, and 4+ banners', async () => {
  const { getSecondaryBanners } = await import('../src/lib/banner.ts');

  const mk = (n) =>
    Array.from({ length: n }, (_, i) => ({
      imageUrl: `https://example.com/${i + 1}.jpg`,
      text: `Campaña ${i + 1}`,
      linkUrl: `/campana-${i + 1}`,
    }));

  // 0 or 1 banner -> no secondary row
  assert.deepEqual(getSecondaryBanners([], 0), []);
  assert.deepEqual(getSecondaryBanners(mk(1), 0), []);

  // 2 banners -> 2 interactive cards with original index
  const two = getSecondaryBanners(mk(2), 0);
  assert.equal(two.length, 2);
  assert.deepEqual(two.map((b) => b.index), [0, 1]);

  // 3+ banners -> next 2 non-active banners wrapping around
  const three = getSecondaryBanners(mk(3), 1);
  assert.equal(three.length, 2);
  assert.deepEqual(three.map((b) => b.index), [2, 0]);

  const four = getSecondaryBanners(mk(4), 0);
  assert.equal(four.length, 2);
  assert.deepEqual(four.map((b) => b.index), [1, 2]);

  const fiveAt3 = getSecondaryBanners(mk(5), 3);
  assert.equal(fiveAt3.length, 2);
  assert.deepEqual(fiveAt3.map((b) => b.index), [4, 0]);
});

test('BannerSlider: renders clean panoramic mobile banner and 2 side-by-side desktop cards without text overlay', () => {
  const src = read('src/components/features/BannerSlider.tsx');

  assert.match(src, /from ['"]next\/image['"]/);
  assert.doesNotMatch(src, /<img\b/);
  assert.match(src, /getSecondaryBanners/);
  assert.match(src, /aspect-\[2\.3\/1\]/);
  assert.match(src, /hidden sm:grid sm:grid-cols-2/);
  assert.match(src, /onMouseEnter/);
  assert.match(src, /onMouseLeave/);
  assert.doesNotMatch(src, /bg-gradient-to-t/);
});
