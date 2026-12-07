'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { Category } from '@/types';
import { CategoryIcon } from '@/components/ui/CategoryIcon';

export const CategoryCarousel = ({ categories }: { categories: Category[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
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
    <div className="relative mt-5 sm:mt-6 pb-2">
      <nav
        ref={scrollRef}
        onScroll={updateScrollState}
        aria-label="Explorar categorías"
        className="flex items-start gap-3 sm:gap-5 overflow-x-auto py-1 hide-scrollbar scroll-smooth"
      >
        <Link
          href="/productos"
          className="group flex w-20 sm:w-24 shrink-0 flex-col items-center text-center focus-visible:outline-none"
        >
          <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-neutral-200 bg-white text-primary shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:border-primary group-hover:bg-neutral-50 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 motion-reduce:transform-none">
            <LayoutGrid className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="mt-2 text-xs font-semibold leading-tight text-primary line-clamp-2">
            Todos
          </span>
        </Link>

        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categorias/${c.slug}`}
            className="group flex w-20 sm:w-24 shrink-0 flex-col items-center text-center focus-visible:outline-none"
          >
            <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-neutral-200 bg-white text-primary shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:border-primary group-hover:bg-neutral-50 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 motion-reduce:transform-none">
              <CategoryIcon imageUrl={c.imageUrl} fallbackKey="tag" className="h-6 w-6" />
            </span>
            <span className="mt-2 text-xs font-medium leading-tight text-neutral-700 group-hover:text-primary line-clamp-2">
              {c.name}
            </span>
          </Link>
        ))}
      </nav>

      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label="Categorías anteriores"
          className="absolute left-0 top-7 sm:top-8 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-primary shadow-md transition-colors hover:border-neutral-400 hover:bg-neutral-50 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label="Más categorías"
          className="absolute right-0 top-7 sm:top-8 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-primary shadow-md transition-colors hover:border-neutral-400 hover:bg-neutral-50 sm:flex"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
