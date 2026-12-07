import React, { Suspense } from 'react';
import { CatalogBrowser } from '@/components/features/CatalogBrowser';
import { fetcher } from '@/services/api';
import { Category, Product } from '@/types';

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { categorySlug: string };
  searchParams: {
    search?: string;
    sort?: string;
    inStock?: string;
    onSale?: string;
  };
}) {
  const { categorySlug } = params;
  const { search, sort, inStock, onSale } = searchParams;

  let products: Product[] = [];
  let categories: Category[] = [];

  const queryParams = new URLSearchParams();
  if (categorySlug) queryParams.append('category', categorySlug);
  if (search) queryParams.append('search', search);

  const qs = queryParams.toString();
  const endpoint = `/products${qs ? `?${qs}` : ''}`;

  const [productsRes, categoriesRes] = await Promise.allSettled([
    fetcher<Product[]>(endpoint),
    fetcher<Category[]>('/categories'),
  ]);

  let productsError: string | null = null;
  if (productsRes.status === 'fulfilled') {
    products = productsRes.value;
  } else {
    productsError = 'Ocurrió un problema de conexión temporal al cargar los productos de esta categoría.';
  }

  if (categoriesRes.status === 'fulfilled') {
    categories = categoriesRes.value;
  }

  const currentCategory = categories.find((c) => c.slug === categorySlug);

  return (
    <Suspense fallback={<div className="store-shell py-14 text-sm text-neutral-500">Cargando categoría...</div>}>
      <CatalogBrowser
        title={currentCategory?.name || 'Catálogo'}
        products={products}
        categories={categories}
        activeCategorySlug={categorySlug}
        searchQuery={search}
        initialSort={sort}
        initialInStock={inStock === '1'}
        initialOnSale={onSale === '1'}
        productsError={productsError}
        retryHref={`/categorias/${categorySlug}${qs ? `?${qs}` : ''}`}
        emptyBaseHref="/productos"
      />
    </Suspense>
  );
}
