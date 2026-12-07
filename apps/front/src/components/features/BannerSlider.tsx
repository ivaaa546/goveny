'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BannerItem, getSecondaryBanners } from '@/lib/banner';

export default function BannerSlider({ banners }: { banners: BannerItem[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const hasMultiple = banners.length > 1;

  const changeSlide = (direction: number) => {
    setCurrentIndex((current) => (current + direction + banners.length) % banners.length);
  };

  useEffect(() => {
    if (!hasMultiple || isPaused) return;
    const interval = window.setInterval(() => {
      setCurrentIndex((current) => (current + 1) % banners.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [banners.length, hasMultiple, isPaused]);

  if (!banners.length) return null;

  const index = currentIndex % banners.length;
  const banner = banners[index];
  const campaignLabel = banner.text?.trim() || `Campaña ${index + 1}`;
  const secondaryBanners = getSecondaryBanners(banners, index);

  const heroMedia = (
    <Image
      src={banner.imageUrl}
      alt={campaignLabel}
      fill
      sizes="(max-width: 1320px) 100vw, 1320px"
      priority={index === 0}
      unoptimized
      className="object-cover"
    />
  );

  return (
    <section
      aria-label="Campañas destacadas"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {/* Main Full-Width Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100"
        onTouchStart={(e) => {
          if (!hasMultiple) return;
          setTouchStartX(e.touches[0].clientX);
        }}
        onTouchEnd={(e) => {
          if (!hasMultiple || touchStartX === null) return;
          const diff = touchStartX - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 40) {
            changeSlide(diff > 0 ? 1 : -1);
          }
          setTouchStartX(null);
        }}
        onKeyDown={(event) => {
          if (!hasMultiple) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <div
          role="group"
          aria-roledescription={hasMultiple ? 'diapositiva' : undefined}
          aria-label={`${index + 1} de ${banners.length}`}
          className="relative aspect-[2/1] sm:aspect-[3.6/1] lg:aspect-[4/1] max-h-[300px] w-full bg-neutral-100"
        >
          {banner.linkUrl ? (
            <Link
              href={banner.linkUrl}
              className="relative block h-full w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              aria-label={campaignLabel}
            >
              {heroMedia}
            </Link>
          ) : (
            heroMedia
          )}
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                changeSlide(-1);
              }}
              aria-label="Campaña anterior"
              className="absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-md transition-colors hover:bg-white sm:flex"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                changeSlide(1);
              }}
              aria-label="Campaña siguiente"
              className="absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-md transition-colors hover:bg-white sm:flex"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* 3 Secondary Campaign Cards Side-by-Side Below */}
      {secondaryBanners.length > 0 && (
        <div
          className={`mt-2.5 sm:mt-3 grid gap-2 sm:gap-3 ${
            secondaryBanners.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {secondaryBanners.map(({ item, index: itemIndex, isActive }) => {
            const label = item.text?.trim() || `Campaña ${itemIndex + 1}`;
            const cardInner = (
              <Image
                src={item.imageUrl}
                alt={label}
                fill
                sizes="(max-width: 640px) 33vw, 430px"
                unoptimized
                className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
              />
            );

            const cardClass = `group relative block aspect-[2/1] sm:aspect-[3/1] max-h-[120px] w-full overflow-hidden rounded-xl border bg-neutral-100 text-left transition-all ${
              isActive
                ? 'border-primary ring-2 ring-primary/20'
                : 'border-neutral-200 hover:border-neutral-400'
            }`;

            if (banners.length >= 4 && item.linkUrl) {
              return (
                <Link
                  key={`${item.imageUrl}-${itemIndex}`}
                  href={item.linkUrl}
                  aria-label={label}
                  className={cardClass}
                >
                  {cardInner}
                </Link>
              );
            }

            return (
              <button
                key={`${item.imageUrl}-${itemIndex}`}
                type="button"
                onClick={() => setCurrentIndex(itemIndex)}
                aria-label={`Ver ${label}`}
                aria-current={isActive ? 'true' : undefined}
                className={cardClass}
              >
                {cardInner}
              </button>
            );
          })}
        </div>
      )}

      {hasMultiple && banners.length > 3 && (
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((item, itemIndex) => (
            <button
              key={itemIndex}
              type="button"
              onClick={() => setCurrentIndex(itemIndex)}
              aria-label={`Ir a ${item.text || `campaña ${itemIndex + 1}`}`}
              aria-current={itemIndex === index}
              className={`h-2 rounded-full transition-all ${
                itemIndex === index ? 'w-6 bg-primary' : 'w-2 bg-neutral-300 hover:bg-neutral-500'
              }`}
            />
          ))}
        </div>
      )}

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        Campaña {index + 1} de {banners.length}: {campaignLabel}
      </span>
    </section>
  );
}
