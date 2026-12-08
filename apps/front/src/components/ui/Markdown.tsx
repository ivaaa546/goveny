import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';

const components: Components = {
  h1: ({ children }) => <h2 className="mt-10 mb-3 text-2xl font-bold text-primary">{children}</h2>,
  h2: ({ children }) => <h2 className="mt-10 mb-3 text-2xl font-bold text-primary">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 mb-2 text-xl font-semibold text-primary">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-6 mb-2 text-lg font-semibold text-primary">{children}</h4>,
  p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-4 list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 list-decimal space-y-1 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="mb-4 border-l-4 border-neutral-300 pl-4 italic text-neutral-600">{children}</blockquote>
  ),
  hr: () => <hr className="my-8 border-neutral-200" />,
  strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        className="font-medium text-primary underline underline-offset-2 hover:text-accent-hover"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  },
};

/** Renderiza Markdown sin HTML crudo: react-markdown lo ignora y filtra URLs peligrosas por defecto. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="text-neutral-700">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}
