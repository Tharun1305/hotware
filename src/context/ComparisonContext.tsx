'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProductComplete } from '@/types/hardware';

interface ComparisonContextType {
  selectedProducts: ProductComplete[];
  addProduct: (product: ProductComplete) => boolean;
  removeProduct: (productId: string) => void;
  clearAll: () => void;
  isInComparison: (productId: string) => boolean;
  isTrayMinimized: boolean;
  setIsTrayMinimized: (minimized: boolean) => void;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

const STORAGE_KEY = 'hotware_comparison_tray_v1';
const MAX_COMPARISON_ITEMS = 4;

export function ComparisonProvider({ children }: { children: React.ReactNode }) {
  const [selectedProducts, setSelectedProducts] = useState<ProductComplete[]>([]);
  const [isTrayMinimized, setIsTrayMinimized] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load persisted selections from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSelectedProducts(parsed.slice(0, MAX_COMPARISON_ITEMS));
        }
      }
    } catch (e) {
      console.warn('Failed to load comparison tray from storage:', e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedProducts));
    } catch (e) {
      console.warn('Failed to save comparison tray:', e);
    }
  }, [selectedProducts, isInitialized]);

  const addProduct = (product: ProductComplete): boolean => {
    if (selectedProducts.some(p => p.id === product.id)) {
      return false; // Already present
    }
    if (selectedProducts.length >= MAX_COMPARISON_ITEMS) {
      return false; // Caller handles the UI feedback
    }
    setSelectedProducts(prev => [...prev, product]);
    setIsTrayMinimized(false);
    return true;
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(prev => prev.filter(p => p.id !== productId));
  };

  const clearAll = () => {
    setSelectedProducts([]);
  };

  const isInComparison = (productId: string) => {
    return selectedProducts.some(p => p.id === productId);
  };

  return (
    <ComparisonContext.Provider
      value={{
        selectedProducts,
        addProduct,
        removeProduct,
        clearAll,
        isInComparison,
        isTrayMinimized,
        setIsTrayMinimized
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return context;
}

