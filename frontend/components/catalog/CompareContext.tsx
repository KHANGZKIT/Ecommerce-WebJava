"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface CompareItem {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  categoryName?: string;
  categoryId?: number;
}

interface CompareContextValue {
  items: CompareItem[];
  isSelected: (id: number) => boolean;
  toggleItem: (product: CompareItem) => void;
  removeItem: (id: number) => void;
  clearAll: () => void;
  maxItems: number;
}

const STORAGE_KEY = "techgear:compare-items:v1";
const MAX_COMPARE_ITEMS = 3;

const CompareContext = createContext<CompareContextValue>({
  items: [],
  isSelected: () => false,
  toggleItem: () => {},
  removeItem: () => {},
  clearAll: () => {},
  maxItems: MAX_COMPARE_ITEMS,
});

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, MAX_COMPARE_ITEMS));
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  const persist = useCallback((next: CompareItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }, []);

  const isSelected = useCallback(
    (id: number) => items.some((item) => item.id === id),
    [items]
  );

  const toggleItem = useCallback(
    (product: CompareItem) => {
      const exists = items.some((item) => item.id === product.id);
      if (exists) {
        persist(items.filter((item) => item.id !== product.id));
        return;
      }
      const nextItem: CompareItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        categoryName: product.categoryName,
        categoryId: product.categoryId,
      };
      if (items.length >= MAX_COMPARE_ITEMS) {
        persist([...items.slice(1), nextItem]);
      } else {
        persist([...items, nextItem]);
      }
    },
    [items, persist]
  );

  const removeItem = useCallback(
    (id: number) => {
      persist(items.filter((item) => item.id !== id));
    },
    [items, persist]
  );

  const clearAll = useCallback(() => {
    persist([]);
  }, [persist]);

  return (
    <CompareContext.Provider
      value={{
        items,
        isSelected,
        toggleItem,
        removeItem,
        clearAll,
        maxItems: MAX_COMPARE_ITEMS,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
