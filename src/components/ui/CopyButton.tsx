'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { toast } from '@/components/ui/loading/Toast';

interface CopyButtonProps {
  text: string;
  label?: string;
  successMessage?: string;
  className?: string;
}

export function CopyButton({
  text,
  label = 'Share SKU',
  successMessage = 'Copied to clipboard',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(successMessage, text);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy', 'Please copy manually from the address bar.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`px-3.5 py-1.5 min-h-[36px] rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-xs font-mono text-ink-secondary hover:text-ink-primary transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${className}`}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#00ff88]" />
          <span className="text-[#00ff88]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

