import React, { Suspense } from 'react';
import { CatalogBrowser } from '@/components/features/CatalogBrowser';
import { selectFeatured } from '@/lib/catalog';
import { listProducts } from '@/services/products';
import { listCategories } from '@/services/categories';
import { Category, Product } from '@/types';

export const metadata = {
  title: 'Destacados',
};

export default async function DestacadosPage({
  searchParams,
}: {
  searchParams: { sort?: string; inStock?: string; onSale?: string };
}) {
  const { sort, inStock, onSale } = searchParams;

  const [productsRes, categoriesRes] = await Promise.allSettled([listProducts(), listCategories()]);

  let products: Product[] = [];
  let categories: Category[] = [];
  let productsError: string | null = null;

  if (productsRes.status === 'fulfilled') {
    products = selectFeatured(productsRes.value);
  } else {
    productsError = 'Ocurrió un problema de conexión temporal al cargar los destacados.';
  }
  if (categoriesRes.status === 'fulfilled') categories = categoriesRes.value;

  return (
    <Suspense fallback={<div className="store-shell py-14 text-sm text-neutral-500">Cargando destacados...</div>}>
      <CatalogBrowser
        title="Destacados"
        products={products}
        categories={categories}
        initialSort={sort}
        initialInStock={inStock === '1'}
        initialOnSale={onSale === '1'}
        productsError={productsError}
        retryHref="/destacados"
        emptyBaseHref="/productos"
        emptyMessage="Aún no hay productos destacados. Vuelve pronto para descubrir novedades."
      />
    </Suspense>
  );
}
