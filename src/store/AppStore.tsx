import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { makeEmptyData, makeId, makeSeedData, SETTINGS_SCHEMA_VERSION } from '@/data/seed';
import type { AppData, BarcodeProduct, InventoryDraft, InventoryItem, Settings, Transaction, TransactionDraft, WaterLog } from '@/types';

export const STORAGE_KEY = '@xiaoman/app-data/v1';

interface AppStoreValue extends AppData {
  hydrated: boolean;
  saveItem: (draft: InventoryDraft) => string;
  consumeItem: (id: string, amount?: number) => void;
  deleteItem: (id: string) => void;
  restoreItem: (id: string) => void;
  saveTransaction: (draft: TransactionDraft & { id?: string }) => string;
  deleteTransaction: (id: string) => void;
  addWater: (amount: number) => void;
  deleteWater: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  saveBarcodeProduct: (barcode: string, product: BarcodeProduct) => void;
  resetDemo: () => void;
  clearAll: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

function sanitizeLoaded(raw: string): AppData {
  const parsed = JSON.parse(raw) as Partial<AppData>;
  if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.waterLogs) || !parsed.settings) {
    throw new Error('Invalid local data shape');
  }
  const fallback = makeEmptyData();
  return {
    items: parsed.items,
    transactions: parsed.transactions,
    waterLogs: parsed.waterLogs,
    settings: { ...fallback.settings, ...parsed.settings, schemaVersion: SETTINGS_SCHEMA_VERSION },
    barcodeCatalog: { ...fallback.barcodeCatalog, ...(parsed.barcodeCatalog ?? {}) },
  };
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    let alive = true;
    async function hydrate() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        const next = stored ? sanitizeLoaded(stored) : makeSeedData();
        if (alive) setData(next);
      } catch {
        if (alive) setData(makeSeedData());
      }
    }
    void hydrate();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!data) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data]);

  const saveItem = useCallback((draft: InventoryDraft) => {
    const id = draft.id ?? makeId('food');
    const now = new Date().toISOString();
    setData((previous) => {
      if (!previous) return previous;
      const existing = previous.items.find((item) => item.id === id);
      const item: InventoryItem = {
        ...draft,
        id,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        finishedAt: draft.quantity > 0 ? undefined : existing?.finishedAt ?? now,
      };
      const items = existing ? previous.items.map((entry) => entry.id === id ? item : entry) : [item, ...previous.items];
      const barcodeCatalog = item.barcode
        ? { ...previous.barcodeCatalog, [item.barcode]: { name: item.name, icon: item.icon, category: item.category, unit: item.unit } }
        : previous.barcodeCatalog;
      return { ...previous, items, barcodeCatalog };
    });
    return id;
  }, []);

  const consumeItem = useCallback((id: string, amount = 1) => {
    const now = new Date().toISOString();
    setData((previous) => previous ? {
      ...previous,
      items: previous.items.map((item) => {
        if (item.id !== id || item.finishedAt) return item;
        const nextQuantity = Math.max(0, Number((item.quantity - amount).toFixed(2)));
        return { ...item, quantity: nextQuantity, finishedAt: nextQuantity === 0 ? now : undefined, updatedAt: now };
      }),
    } : previous);
  }, []);

  const deleteItem = useCallback((id: string) => {
    setData((previous) => previous ? { ...previous, items: previous.items.filter((item) => item.id !== id) } : previous);
  }, []);

  const restoreItem = useCallback((id: string) => {
    const now = new Date().toISOString();
    setData((previous) => previous ? {
      ...previous,
      items: previous.items.map((item) => item.id === id ? { ...item, quantity: 1, finishedAt: undefined, updatedAt: now } : item),
    } : previous);
  }, []);

  const saveTransaction = useCallback((draft: TransactionDraft & { id?: string }) => {
    const id = draft.id ?? makeId('bill');
    setData((previous) => {
      if (!previous) return previous;
      const existing = previous.transactions.find((item) => item.id === id);
      const next: Transaction = {
        ...draft,
        id,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      const transactions = existing
        ? previous.transactions.map((item) => item.id === id ? next : item)
        : [next, ...previous.transactions];
      return { ...previous, transactions };
    });
    return id;
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((previous) => previous ? { ...previous, transactions: previous.transactions.filter((item) => item.id !== id) } : previous);
  }, []);

  const addWater = useCallback((amount: number) => {
    const log: WaterLog = { id: makeId('water'), amount, at: new Date().toISOString() };
    setData((previous) => previous ? { ...previous, waterLogs: [log, ...previous.waterLogs] } : previous);
  }, []);

  const deleteWater = useCallback((id: string) => {
    setData((previous) => previous ? { ...previous, waterLogs: previous.waterLogs.filter((item) => item.id !== id) } : previous);
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((previous) => previous ? { ...previous, settings: { ...previous.settings, ...patch } } : previous);
  }, []);

  const saveBarcodeProduct = useCallback((barcode: string, product: BarcodeProduct) => {
    setData((previous) => previous ? { ...previous, barcodeCatalog: { ...previous.barcodeCatalog, [barcode]: product } } : previous);
  }, []);

  const resetDemo = useCallback(() => setData(makeSeedData()), []);
  const clearAll = useCallback(() => setData(makeEmptyData()), []);

  const value = useMemo<AppStoreValue | null>(() => {
    if (!data) return null;
    return {
      ...data,
      hydrated: true,
      saveItem,
      consumeItem,
      deleteItem,
      restoreItem,
      saveTransaction,
      deleteTransaction,
      addWater,
      deleteWater,
      updateSettings,
      saveBarcodeProduct,
      resetDemo,
      clearAll,
    };
  }, [data, saveItem, consumeItem, deleteItem, restoreItem, saveTransaction, deleteTransaction, addWater, deleteWater, updateSettings, saveBarcodeProduct, resetDemo, clearAll]);

  if (!value) {
    return (
      <AppStoreContext.Provider value={null}>
        {children}
      </AppStoreContext.Provider>
    );
  }

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const value = useContext(AppStoreContext);
  if (!value) throw new Error('useAppStore must be used inside AppStoreProvider after hydration');
  return value;
}

export function useOptionalAppStore() {
  return useContext(AppStoreContext);
}
