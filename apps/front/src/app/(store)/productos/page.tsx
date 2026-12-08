import React, { Suspense } from 'react';
import { CatalogBrowser } from '@/components/features/CatalogBrowser';
import { listProducts } from '@/services/products';
import { listCategories } from '@/services/categories';
import { Category, Product } from '@/types';

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: {
    category?: string;
    search?: string;
    sort?: string;
    inStock?: string;
    onSale?: string;
  };
}) {
  const { category, search, sort, inStock, onSale } = searchParams;

  let products: Product[] = [];
  let categories: Category[] = [];

  const queryParams = new URLSearchParams();
  if (category) queryParams.append('category', category);
  if (search) queryParams.append('search', search);

  const qs = queryParams.toString();
  const [productsRes, categoriesRes] = await Promise.allSettled([
    listProducts(qs),
    listCategories(),
  ]);

  let productsError: string | null = null;
  if (productsRes.status === 'fulfilled') {
    products = productsRes.value;
  } else {
    productsError = 'Ocurrió un problema de conexión temporal al cargar el catálogo de productos.';
  }

  if (categoriesRes.status === 'fulfilled') {
    categories = categoriesRes.value;
  }

  const title = category
    ? categories.find((c) => c.slug === category)?.name || 'Catálogo'
    : 'Todos los productos';

  return (
    <Suspense fallback={<div className="store-shell py-14 text-sm text-neutral-500">Cargando catálogo...</div>}>
      <CatalogBrowser
        title={title}
        products={products}
        categories={categories}
        activeCategorySlug={category}
        searchQuery={search}
        initialSort={sort}
        initialInStock={inStock === '1'}
        initialOnSale={onSale === '1'}
        productsError={productsError}
        retryHref={`/productos${qs ? `?${qs}` : ''}`}
        emptyBaseHref="/productos"
      />
    </Suspense>
  );
}
