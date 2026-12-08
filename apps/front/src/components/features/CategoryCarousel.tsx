'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { Category } from '@/types';
import { CategoryIcon } from '@/components/ui/CategoryIcon';

export const CategoryCarousel = ({ categories }: { categories: Category[] }) => {
  const scrollRef = useRef<HTMLElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [categories.length]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(260, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  return (
    <div className="relative mt-5 sm:mt-6">
      <nav
        ref={scrollRef}
        onScroll={updateScrollState}
        aria-label="Explorar categorías"
        className="flex items-center gap-2.5 overflow-x-auto py-1 hide-scrollbar scroll-smooth"
      >
        <Link
          href="/productos"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Todos</span>
        </Link>

        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categorias/${c.slug}`}
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-primary hover:bg-neutral-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <CategoryIcon
              imageUrl={c.imageUrl}
              fallbackKey="tag"
              className="h-4 w-4 shrink-0 text-neutral-500 transition-colors group-hover:text-primary"
            />
            <span className="whitespace-nowrap">{c.name}</span>
          </Link>
        ))}
      </nav>

      {canScrollLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-14 items-center justify-start bg-gradient-to-r from-background via-background/85 to-transparent sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Categorías anteriores"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-500 shadow-sm backdrop-blur-sm transition-colors hover:border-neutral-300 hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {canScrollRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-14 items-center justify-end bg-gradient-to-l from-background via-background/85 to-transparent sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Más categorías"
            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200/80 bg-white/90 text-neutral-500 shadow-sm backdrop-blur-sm transition-colors hover:border-neutral-300 hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
