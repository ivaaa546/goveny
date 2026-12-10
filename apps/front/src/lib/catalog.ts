export type CatalogSort = 'featured' | 'price_asc' | 'price_desc' | 'discount';

export interface CatalogVariantLike {
  price: string | number;
  stock: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface CatalogProductLike {
  price: string | number;
  previousPrice?: string | number | null;
  stock: number;
  featured?: boolean;
  variants?: CatalogVariantLike[];
}

export interface CatalogFilterOptions {
  sort?: CatalogSort;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
}

const VALID_SORTS: readonly CatalogSort[] = ['featured', 'price_asc', 'price_desc', 'discount'];

export function parseCatalogSort(value?: string | null): CatalogSort {
  if (value && (VALID_SORTS as readonly string[]).includes(value)) {
    return value as CatalogSort;
  }
  return 'featured';
}

export function hasAvailableStock(product: CatalogProductLike): boolean {
  if (product.variants && product.variants.length > 0) {
    return product.variants.some((v) => v.status !== 'INACTIVE' && v.stock > 0);
  }
  return product.stock > 0;
}

export function getAvailableStockCount(product: CatalogProductLike): number {
  if (product.variants && product.variants.length > 0) {
    return product.variants
      .filter((v) => v.status !== 'INACTIVE' && v.stock > 0)
      .reduce((sum, v) => sum + v.stock, 0);
  }
  return Math.max(0, product.stock);
}

export function getEffectivePrice(product: CatalogProductLike): number {
  if (product.variants && product.variants.length > 0) {
    const activeInStock = product.variants
      .filter((v) => v.status !== 'INACTIVE' && v.stock > 0)
      .map((v) => Number(v.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (activeInStock.length > 0) {
      return Math.min(...activeInStock);
    }
    const activeAny = product.variants
      .filter((v) => v.status !== 'INACTIVE')
      .map((v) => Number(v.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (activeAny.length > 0) {
      return Math.min(...activeAny);
    }
  }
  const base = Number(product.price);
  return Number.isFinite(base) ? base : 0;
}

export function getDiscountPercent(
  price: number | string,
  previousPrice?: number | string | null
): number | null {
  const current = Number(price);
  const previous = Number(previousPrice);
  if (!Number.isFinite(current) || !Number.isFinite(previous) || current <= 0 || previous <= current) {
    return null;
  }
  const pct = Math.round(((previous - current) / previous) * 100);
  return pct >= 1 ? pct : null;
}

export function filterAndSortCatalog<T extends CatalogProductLike>(
  products: T[],
  options: CatalogFilterOptions = {}
): T[] {
  const { sort = 'featured', inStockOnly = false, onSaleOnly = false } = options;

  const filtered = products.filter((product) => {
    if (inStockOnly && !hasAvailableStock(product)) return false;
    if (onSaleOnly && getDiscountPercent(product.price, product.previousPrice) === null) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (sort === 'price_asc') {
      return getEffectivePrice(a) - getEffectivePrice(b);
    }
    if (sort === 'price_desc') {
      return getEffectivePrice(b) - getEffectivePrice(a);
    }
    if (sort === 'discount') {
      const aStock = hasAvailableStock(a) ? 1 : 0;
      const bStock = hasAvailableStock(b) ? 1 : 0;
      if (aStock !== bStock) return bStock - aStock;
      const aDisc = getDiscountPercent(a.price, a.previousPrice) ?? 0;
      const bDisc = getDiscountPercent(b.price, b.previousPrice) ?? 0;
      return bDisc - aDisc;
    }

    // Default ('featured'): in-stock first, then featured, then discounted
    const aStock = hasAvailableStock(a) ? 1 : 0;
    const bStock = hasAvailableStock(b) ? 1 : 0;
    if (aStock !== bStock) return bStock - aStock;

    const aFeatured = a.featured ? 1 : 0;
    const bFeatured = b.featured ? 1 : 0;
    if (aFeatured !== bFeatured) return bFeatured - aFeatured;

    const aOffer = getDiscountPercent(a.price, a.previousPrice) !== null ? 1 : 0;
    const bOffer = getDiscountPercent(b.price, b.previousPrice) !== null ? 1 : 0;
    if (aOffer !== bOffer) return bOffer - aOffer;

    return 0;
  });
}

/** Productos marcados como destacados desde el panel. */
export function selectFeatured<T extends CatalogProductLike>(products: T[]): T[] {
  return products.filter((p) => Boolean(p.featured));
}

/** Productos con descuento real (precio anterior mayor al actual). */
export function selectOffers<T extends CatalogProductLike>(products: T[]): T[] {
  return products.filter((p) => getDiscountPercent(p.price, p.previousPrice) !== null);
}

export function selectHomeShowcase<T extends CatalogProductLike>(
  products: T[],
  limit = 12
): T[] {
  return [...products]
    .sort((a, b) => {
      const aStock = hasAvailableStock(a) ? 1 : 0;
      const bStock = hasAvailableStock(b) ? 1 : 0;
      if (aStock !== bStock) return bStock - aStock;

      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;

      const aDisc = getDiscountPercent(a.price, a.previousPrice) ?? 0;
      const bDisc = getDiscountPercent(b.price, b.previousPrice) ?? 0;
      if (aDisc !== bDisc) return bDisc - aDisc;

      return 0;
    })
    .slice(0, limit);
}
