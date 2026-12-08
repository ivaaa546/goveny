import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicPage, type PublicPage } from '@/services/pages';
import { ApiError } from '@/services/api';
import { Markdown } from '@/components/ui/Markdown';

async function loadPage(slug: string): Promise<PublicPage> {
  try {
    return await getPublicPage(slug);
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const page = await getPublicPage(params.slug);
    return { title: page.title };
  } catch {
    return { title: 'Página no encontrada' };
  }
}

export default async function InfoPage({ params }: { params: { slug: string } }) {
  const page = await loadPage(params.slug);

  return (
    <div className="store-shell py-12">
      <article className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-primary mb-6">{page.title}</h1>
        <Markdown>{page.content}</Markdown>
      </article>
    </div>
  );
}
