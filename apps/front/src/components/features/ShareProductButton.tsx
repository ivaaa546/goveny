'use client';

import React, { useState } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ShareProductButtonProps {
  productName: string;
  productSlug: string;
  price?: string;
  variant?: 'detail' | 'admin' | 'compact';
}

export default function ShareProductButton({
  productName,
  productSlug,
  price,
  variant = 'detail',
}: ShareProductButtonProps) {
  const [copied, setCopied] = useState(false);

  const getProductUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/${productSlug}`;
    }
    return `/${productSlug}`;
  };

  const handleCopyLink = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const url = getProductUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };

  const handleNativeShare = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const url = getProductUrl();
    const shareData = {
      title: productName,
      text: price
        ? `Mira ${productName} por Q ${parseFloat(price).toFixed(2)}`
        : productName,
      url: url,
    };

    if (
      typeof navigator !== 'undefined' &&
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          handleCopyLink();
        }
        return;
      }
    }
    // Fallback: copiar al portapapeles
    handleCopyLink();
  };

  // Versión compacta para la tabla de administración
  if (variant === 'admin') {
    return (
      <button
        type="button"
        onClick={handleCopyLink}
        title="Copiar enlace directo para anuncios"
        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-all border ${copied
          ? 'bg-neutral-50 text-neutral-700 border-neutral-200'
          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100 hover:text-primary shadow-sm'
          }`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-neutral-600" />
            <span>¡Copiado!</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-neutral-500" />
            <span>Link</span>
          </>
        )}
      </button>
    );
  }

  // Versión para la página pública de detalle del producto
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleNativeShare}
        className={copied ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-50' : ''}
        title="Compartir o copiar enlace del producto"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-700 motion-panel" />
            <span>¡Enlace copiado!</span>
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4 text-neutral-500" />
            <span>Compartir producto</span>
          </>
        )}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleCopyLink}
        title="Copiar enlace directo al portapapeles"
        className="w-11 px-0"
        aria-label="Copiar enlace"
      >
        {copied ? (
          <Check className="w-4 h-4 text-emerald-700" />
        ) : (
          <Copy className="w-4 h-4 text-neutral-600" />
        )}
      </Button>
    </div>
  );
}
