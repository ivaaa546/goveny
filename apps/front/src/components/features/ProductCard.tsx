import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { getAvailableStockCount, getDiscountPercent, hasAvailableStock } from '@/lib/catalog';
import { QuickAddButton } from './QuickAddButton';

export const ProductCard = ({ product, horizontal = false }: { product: Product; horizontal?: boolean }) => {
  const price = Number(product.price);
  const previous = Number(product.previousPrice);
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const isOutOfStock = !hasAvailableStock(product);
  const availableStock = getAvailableStockCount(product);
  const isLowStock = !isOutOfStock && availableStock > 0 && availableStock <= 5;
  const discountPercent = getDiscountPercent(price, previous);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all hover:border-neutral-400 hover:shadow-sm ${
        horizontal ? 'md:flex-row md:items-center' : ''
      }`}
    >
      {/* Proportional product media container */}
      <Link
        href={`/${product.slug}`}
        className={`relative block w-full shrink-0 overflow-hidden bg-neutral-50/60 p-3 sm:p-4 ${
          horizontal ? 'aspect-square md:w-2/5 md:shrink-0 md:aspect-square' : 'aspect-[4/3]'
        }`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative flex h-full w-full items-center justify-center">
          <Image
            src={product.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized
            className="object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
          />
        </div>
        {(isOutOfStock || discountPercent !== null) && (
          <span
            className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-semibold shadow-sm ${
              isOutOfStock
                ? 'bg-neutral-800 text-white'
                : 'bg-primary text-white'
            }`}
          >
            {isOutOfStock ? 'Agotado' : `-${discountPercent}%`}
          </span>
        )}
      </Link>

      {/* Product info and conversion controls */}
      <div
        className={`flex flex-1 flex-col justify-between gap-2.5 border-t border-neutral-100 p-3.5 sm:p-4 ${
          horizontal ? 'md:border-t-0 md:p-6' : ''
        }`}
      >
        <div>
          <div className="flex h-5 items-center justify-between gap-1.5">
            <p className="text-xs text-neutral-500 truncate">{product.category?.name || 'General'}</p>
            {hasVariants ? (
              <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                {product.variants!.length} opciones
              </span>
            ) : isLowStock ? (
              <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                Últimas {availableStock}
              </span>
            ) : !isOutOfStock ? (
              <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                En stock
              </span>
            ) : null}
          </div>

          <h3 className="mt-1.5 min-h-[2.5rem] sm:min-h-[2.75rem] text-sm sm:text-base font-medium leading-snug line-clamp-2 text-primary">
            <Link href={`/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="pt-2 border-t border-neutral-100">
          <div className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="text-lg sm:text-xl font-bold text-primary">
              Q {price.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
            </span>
            {discountPercent !== null && (
              <span className="text-xs text-neutral-500 line-through">
                Q {previous.toLocaleString('es-GT', { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>

          <QuickAddButton
            product={product}
            hasVariants={hasVariants}
            isOutOfStock={isOutOfStock}
          />
        </div>
      </div>
    </article>
  );
};
