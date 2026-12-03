'use client';

import React from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useComparison } from '@/context/ComparisonContext';
import { ProductComplete } from '@/types/hardware';
import { toast } from '@/components/ui/loading/Toast';

interface AddToCompareButtonProps {
  product: ProductComplete;
  className?: string;
}

export function AddToCompareButton({ product, className = '' }: AddToCompareButtonProps) {
  const { addProduct, removeProduct, isInComparison, selectedProducts } = useComparison();
  const inDock = isInComparison(product.id);

  const handleClick = () => {
    if (inDock) {
      removeProduct(product.id);
      toast.info('Removed from comparison', product.name);
    } else {
      if (selectedProducts.length >= 4) {
        toast.warning('Comparison tray full', 'Remove a product before adding another (max 4).');
        return;
      }
      addProduct(product);
      toast.success('Added to comparison tray', product.name);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full py-2.5 px-4 rounded-full text-xs font-mono flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
        inDock
          ? 'bg-[#00ff88]/20 border border-[#00ff88] text-[#00ff88] shadow-glass-glow-green font-semibold'
          : 'liquid-glass-pill hover:border-[#38bdf8]/50 text-[#38bdf8]'
      } ${className}`}
      title={inDock ? 'Remove from comparison dock' : 'Add to persistent comparison dock'}
    >
      {inDock ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#00ff88]" />
          <span>Product Docked in Compare Tray</span>
        </>
      ) : (
        <>
          <Plus className="w-3.5 h-3.5" />
          <span>Add to Comparison Dock (2–4 Items)</span>
        </>
      )}
    </button>
  );
}
