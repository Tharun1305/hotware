'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';

interface AdvisorMarkdownProps {
  content: string;
  className?: string;
}

export function AdvisorMarkdown({ content, className }: AdvisorMarkdownProps) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Headings
          h1: ({ children }) => (
            <h1 className="text-base font-mono font-bold text-ink-primary mt-4 mb-2 pb-1.5 border-b border-border-subtle flex items-center gap-2">
              <span className="text-[#00ff88]">#</span>
              <span>{children}</span>
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-mono font-bold text-ink-primary mt-3.5 mb-2 flex items-center gap-1.5">
              <span className="text-[#00ff88]">##</span>
              <span>{children}</span>
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-mono font-bold text-[#00ff88] mt-3 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
              <span>▸</span>
              <span>{children}</span>
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-xs font-mono font-semibold text-ink-secondary mt-2.5 mb-1">
              {children}
            </h4>
          ),

          // Paragraphs
          p: ({ children }) => (
            <p className="text-xs sm:text-sm font-sans text-ink-primary leading-relaxed mb-2 last:mb-0">
              {children}
            </p>
          ),

          // Links — internal links use Next.js Link, external open in new tab
          a: ({ href, children }) => {
            const isInternal = href && (href.startsWith('/') || href.startsWith('#'));
            if (isInternal) {
              return (
                <Link
                  href={href || '#'}
                  className="text-[#00ff88] hover:underline underline-offset-2 font-mono font-medium inline-flex items-center gap-0.5"
                >
                  <span>{children}</span>
                  <span className="text-[10px] opacity-70">↗</span>
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#38bdf8] hover:underline underline-offset-2 font-mono inline-flex items-center gap-0.5"
              >
                <span>{children}</span>
                <span className="text-[10px] opacity-70">↗</span>
              </a>
            );
          },

          // Lists
          ul: ({ children }) => (
            <ul className="my-2.5 space-y-1.5 pl-2 list-none">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2.5 space-y-1.5 pl-2 list-none">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-xs sm:text-sm font-sans text-ink-primary leading-relaxed flex items-start gap-2">
              <span className="text-[#00ff88] mt-1 shrink-0 font-mono text-[9px]">▪</span>
              <span className="flex-1">{children}</span>
            </li>
          ),

          // Inline code
          code: ({ children, className: codeClass }) => {
            const isBlock = codeClass?.includes('language-');
            if (isBlock) {
              return (
                <code className="block bg-surface/90 border border-border-subtle rounded-xl p-3.5 text-[11px] font-mono text-ink-primary overflow-x-auto whitespace-pre my-2.5 shadow-sm">
                  {children}
                </code>
              );
            }
            return (
              <code className="px-1.5 py-0.5 bg-surface-subtle border border-border-subtle rounded-md text-[#00ff88] text-[11px] font-mono font-semibold">
                {children}
              </code>
            );
          },

          // Code block wrapper
          pre: ({ children }) => (
            <pre className="my-2.5 overflow-x-auto">{children}</pre>
          ),

          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="my-3 pl-3.5 border-l-2 border-[#00ff88] text-ink-secondary text-xs font-mono bg-[#00ff88]/5 py-2 pr-3 rounded-r-lg">
              {children}
            </blockquote>
          ),

          // Bold and italic
          strong: ({ children }) => (
            <strong className="font-bold text-ink-primary">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-ink-secondary">{children}</em>
          ),

          // Horizontal rule
          hr: () => (
            <hr className="my-4 border-t border-border-subtle/80" />
          ),

          // Tables
          table: ({ children }) => (
            <div className="my-4 rounded-xl border border-border-glass bg-surface/70 backdrop-blur-sm shadow-glass-sm overflow-hidden">
              <div className="px-3 py-1.5 bg-surface-subtle/80 border-b border-border-subtle flex items-center justify-between text-[10px] font-mono text-ink-muted">
                <span className="flex items-center gap-1.5 text-[#00ff88]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                  <span>SPECIFICATION MATRIX</span>
                </span>
                <span className="text-[9px] opacity-70">Scroll horizontally on mobile ⇄</span>
              </div>
              <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-border-strong">
                <table className="w-full text-[11px] font-mono text-left border-collapse min-w-[320px]">{children}</table>
              </div>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-surface-subtle/90 border-b border-border-subtle text-ink-secondary">{children}</thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-border-subtle/50">{children}</tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-[#00ff88]/5 transition-colors">{children}</tr>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 font-bold text-ink-primary uppercase tracking-wider text-[10px] whitespace-nowrap bg-surface-subtle/40">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2.5 text-ink-primary align-middle leading-relaxed text-xs">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
