import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import CartIcon from './CartIcon';
import SearchBar from '../features/SearchBar';
import { listCategories } from '@/services/categories';
import { listProducts } from '@/services/products';
import { selectFeatured, selectOffers } from '@/lib/catalog';
import { getSettings } from '@/services/settings';
import { Category } from '@/types';
import NavbarCategories from './NavbarCategories';
import MobileNav from './MobileNav';

export default async function Navbar() {
  let categories: Category[] = [];
  let storeName = 'E-COMMERCE';
  let logoUrl: string | null = null;
  let quickLinksActive = false;
  let quickLinks: any[] = [];
  let hasOffers = false;
  let hasFeatured = false;

  try {
    const [catsRes, settingsRes] = await Promise.all([
      listCategories(),
      getSettings()
    ]);
    categories = catsRes;
    if (settingsRes) {
      if (settingsRes.storeName) storeName = settingsRes.storeName;
      if (settingsRes.logoUrl) logoUrl = settingsRes.logoUrl;
      if (settingsRes.quickLinksActive !== undefined) quickLinksActive = settingsRes.quickLinksActive;
      if (settingsRes.quickLinks) quickLinks = settingsRes.quickLinks;
    }
  } catch (err) {
    console.error('Error fetching data for navbar:', err);
  }

  // "Destacados" y "Ofertas" solo aparecen en el menú si tienen al menos un producto.
  try {
    const products = await listProducts();
    hasFeatured = selectFeatured(products).length > 0;
    hasOffers = selectOffers(products).length > 0;
  } catch (err) {
    console.error('Error fetching products for navbar featured/offers links:', err);
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white shadow-sm">
      {/* Barra Principal: Logo + Buscador Central + Acciones */}
      <div className="store-shell h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center flex-shrink-0" aria-label={storeName}>
          <Image
            src={`${logoUrl || '/logo.png'}?v=2`}
            alt={storeName}
            width={240}
            height={48}
            priority
            unoptimized
            className="h-9 sm:h-10 md:h-12 w-auto max-w-[200px] md:max-w-[240px] object-contain object-left"
          />
        </Link>

        {/* Barra de Búsqueda Centrada y espaciosa (Desktop) */}
        <div className="flex-1 max-w-2xl mx-auto hidden md:block">
          <SearchBar />
        </div>

        {/* Actions (Mobile Nav Drawer + Cart) */}
        <div className="flex items-center space-x-1 md:space-x-4 flex-shrink-0">
          <Link href="/productos" className="hidden lg:inline-flex min-h-11 items-center px-3 text-sm font-medium">Catálogo</Link>
          <MobileNav categories={categories} hasFeatured={hasFeatured} hasOffers={hasOffers} quickLinks={quickLinksActive ? quickLinks : []} storeName={storeName} />
          <CartIcon />
        </div>
      </div>

      <div className="md:hidden px-4 pb-4">
        <SearchBar />
      </div>

      {/* Sub-navbar: Destacados, Ofertas y Enlaces Rápidos (Solo Desktop - Blanco) */}
      <div className="hidden md:block bg-white border-b border-neutral-200 relative z-40">
        <div className="store-shell h-12 flex items-center overflow-x-auto md:overflow-visible hide-scrollbar">
          <NavbarCategories
            categories={[]}
            quickLinks={quickLinks}
            quickLinksActive={quickLinksActive}
            hasFeatured={hasFeatured}
            hasOffers={hasOffers}
          />
        </div>
      </div>
    </header>
  );
}
