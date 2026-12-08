import React from 'react';
import Link from 'next/link';
import { resolveFooterText } from '@/lib/settings';
import { getSettings } from '@/services/settings';
import { listFooterPages, type FooterPageLink } from '@/services/pages';

export default async function Footer() {
  let storeName = 'E-COMMERCE';
  let { footerTagline, footerCopyright } = resolveFooterText();
  try {
    const res = await getSettings();
    if (res?.storeName) storeName = res.storeName;
    ({ footerTagline, footerCopyright } = resolveFooterText(res));
  } catch {
    // ignorar error
  }

  let pages: FooterPageLink[] = [];
  try {
    pages = await listFooterPages();
  } catch {
    // sin páginas si el API no responde
  }

  return (
    <footer className="bg-primary text-white py-10 border-t border-neutral-800">
      <div className="store-shell flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <span className="text-xl font-bold tracking-tighter text-accent-light">{storeName.toUpperCase()}</span>
          {footerTagline && <p className="text-sm text-neutral-300 mt-2">{footerTagline}</p>}
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-6 text-sm text-neutral-300">
          {pages.map((page) => (
            <Link key={page.slug} href={`/p/${page.slug}`} className="hover:text-white transition-colors">
              {page.title}
            </Link>
          ))}
        </nav>
      </div>
      <div className="store-shell mt-8 pt-4 border-t border-neutral-800 text-center text-xs text-neutral-400">
        &copy; {new Date().getFullYear()} {storeName}.{footerCopyright ? ` ${footerCopyright}` : ''}
      </div>
    </footer>
  );
}
