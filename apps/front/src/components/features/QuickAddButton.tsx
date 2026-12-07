'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { trackMetaEvent } from '@/lib/metaPixel';
import { Product } from '@/types';

interface QuickAddButtonProps {
  product: Product;
  hasVariants: boolean;
  isOutOfStock: boolean;
}

export const QuickAddButton = ({
  product,
  hasVariants,
  isOutOfStock,
}: QuickAddButtonProps) => {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  if (isOutOfStock) {
    return (
      <span className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 px-3 text-xs font-semibold text-neutral-500">
        Sin stock
      </span>
    );
  }

  if (hasVariants) {
    return (
      <Link
        href={`/${product.slug}`}
        className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-primary transition-colors hover:bg-neutral-50"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Ver opciones</span>
      </Link>
    );
  }

  const price = parseFloat(product.price);

  const handleQuickAdd = () => {
    if (product.stock <= 0) return;

    addItem({
      productId: product.id,
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      price,
      imageUrl: product.imageUrl,
      stock: product.stock,
      quantity: 1,
    });

    trackMetaEvent('AddToCart', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: price,
      currency: 'GTQ',
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleQuickAdd}
      className={`mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
        added
          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'bg-primary text-white hover:bg-neutral-800'
      }`}
      aria-label={`Agregar ${product.name} al carrito`}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Agregado</span>
        </>
      ) : (
        <>
          <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Agregar</span>
        </>
      )}
    </button>
  );
};
