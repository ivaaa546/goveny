'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, RotateCcw } from 'lucide-react';
import { Category, Product } from '@/types';
import { CatalogSort, filterAndSortCatalog, parseCatalogSort } from '@/lib/catalog';
import { ProductCard } from './ProductCard';
import { CategoryIcon } from '@/components/ui/CategoryIcon';

interface CatalogBrowserProps {
  title: string;
  products: Product[];
  categories: Category[];
  activeCategorySlug?: string;
  searchQuery?: string;
  initialSort?: string;
  initialInStock?: boolean;
  initialOnSale?: boolean;
  productsError?: string | null;
  retryHref: string;
  emptyBaseHref: string;
  /** Mensaje cuando el listado base no tiene productos (p. ej. aún no hay ofertas). */
  emptyMessage?: string;
}

export const CatalogBrowser = ({
  title,
  products,
  categories,
  activeCategorySlug,
  searchQuery,
  initialSort,
  initialInStock = false,
  initialOnSale = false,
  productsError = null,
  retryHref,
  emptyBaseHref,
  emptyMessage,
}: CatalogBrowserProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [sort, setSort] = useState<CatalogSort>(() => parseCatalogSort(initialSort));
  const [inStockOnly, setInStockOnly] = useState<boolean>(initialInStock);
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(initialOnSale);

  const syncUrl = (next: { sort: CatalogSort; inStockOnly: boolean; onSaleOnly: boolean }) => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    if (next.sort && next.sort !== 'featured') {
      params.set('sort', next.sort);
    } else {
      params.delete('sort');
    }
    if (next.inStockOnly) {
      params.set('inStock', '1');
    } else {
      params.delete('inStock');
    }
    if (next.onSaleOnly) {
      params.set('onSale', '1');
    } else {
      params.delete('onSale');
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleSortChange = (nextSort: CatalogSort) => {
    setSort(nextSort);
    syncUrl({ sort: nextSort, inStockOnly, onSaleOnly });
  };

  const handleToggleInStock = () => {
    const next = !inStockOnly;
    setInStockOnly(next);
    syncUrl({ sort, inStockOnly: next, onSaleOnly });
  };

  const handleToggleOnSale = () => {
    const next = !onSaleOnly;
    setOnSaleOnly(next);
    syncUrl({ sort, inStockOnly, onSaleOnly: next });
  };

  const handleResetFilters = () => {
    setSort('featured');
    setInStockOnly(false);
    setOnSaleOnly(false);
    syncUrl({ sort: 'featured', inStockOnly: false, onSaleOnly: false });
  };

  const visibleProducts = useMemo(
    () => filterAndSortCatalog(products, { sort, inStockOnly, onSaleOnly }),
    [products, sort, inStockOnly, onSaleOnly]
  );

  const hasActiveControls = inStockOnly || onSaleOnly || sort !== 'featured';

  return (
    <div className="store-shell py-10 sm:py-14">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Categories Sidebar */}
        <aside className="w-full md:w-52 flex-shrink-0">
          <div className="bg-white border border-neutral-200 rounded-xl p-5 md:sticky md:top-40">
            <h2 className="font-bold text-lg mb-4 text-primary">Categorías</h2>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/productos"
                  className={`block py-2.5 text-sm transition-colors hover:text-accent ${
                    !activeCategorySlug ? 'font-bold text-primary' : 'text-neutral-600'
                  }`}
                >
                  Todos
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categorias/${c.slug}`}
                    className={`flex items-center gap-2 py-2.5 text-sm transition-colors hover:text-accent ${
                      activeCategorySlug === c.slug ? 'font-bold text-primary' : 'text-neutral-600'
                    }`}
                  >
                    <CategoryIcon imageUrl={c.imageUrl} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Catalog Grid + Controls */}
        <div className="flex-1 min-w-0">
          <div className="mb-6 flex flex-col gap-4 border-b border-neutral-200 pb-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                {title}
              </h1>
              {searchQuery && (
                <p className="text-sm text-neutral-600 mt-1">
                  Resultados para <span className="font-semibold text-primary">&ldquo;{searchQuery}&rdquo;</span>
                </p>
              )}
              {!productsError && (
                <p className="text-sm text-neutral-500 mt-1.5 tabular-nums">
                  {visibleProducts.length === products.length
                    ? `${visibleProducts.length} ${visibleProducts.length === 1 ? 'producto encontrado' : 'productos encontrados'}.`
                    : `Mostrando ${visibleProducts.length} de ${products.length} productos.`}
                </p>
              )}
            </div>

            {!productsError && products.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Filter Toggles */}
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtros rápidos">
                  <button
                    type="button"
                    onClick={handleToggleInStock}
                    aria-pressed={inStockOnly}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                      inStockOnly
                        ? 'border-primary bg-primary text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${inStockOnly ? 'bg-emerald-400' : 'bg-emerald-500'}`}
                      aria-hidden="true"
                    />
                    Solo en stock
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleOnSale}
                    aria-pressed={onSaleOnly}
                    className={`inline-flex min-h-11 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                      onSaleOnly
                        ? 'border-primary bg-primary text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'
                    }`}
                  >
                    En oferta
                  </button>

                  {hasActiveControls && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-neutral-600 hover:text-primary transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Limpiar filtros
                    </button>
                  )}
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2">
                  <label htmlFor="catalog-sort" className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    Ordenar por
                  </label>
                  <select
                    id="catalog-sort"
                    value={sort}
                    onChange={(e) => handleSortChange(parseCatalogSort(e.target.value))}
                    className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="featured">Destacados</option>
                    <option value="price_asc">Precio: menor a mayor</option>
                    <option value="price_desc">Precio: mayor a menor</option>
                    <option value="discount">Mayor descuento</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {productsError ? (
            <div className="text-center py-16 bg-white border border-neutral-200 rounded-xl p-8">
              <p className="text-neutral-700 font-medium mb-3">{productsError}</p>
              <Link
                href={retryHref}
                className="inline-flex min-h-11 items-center justify-center px-4 py-2 border border-primary text-sm font-medium rounded-lg text-primary bg-white hover:bg-neutral-50 transition-colors"
              >
                Reintentar carga
              </Link>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white border border-neutral-200 rounded-xl p-8">
              <p className="text-neutral-600 mb-4">
                {emptyMessage && products.length === 0
                  ? emptyMessage
                  : 'No se encontraron productos con los filtros seleccionados.'}
              </p>
              {hasActiveControls ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
                >
                  Limpiar filtros
                </button>
              ) : (
                <Link
                  href={emptyBaseHref}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
                >
                  Ver todo el catálogo
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
