import type { ImageSourcePropType } from 'react-native';

export type FoodCategory = 'snack' | 'drink' | 'dairy' | 'bakery' | 'instant' | 'fruit' | 'nuts' | 'sweet' | 'meal' | 'other';
export type Storage = 'pantry' | 'fridge' | 'freezer';
export type FoodIconKey =
  | 'chips' | 'cookie' | 'chocolate' | 'candy' | 'milk' | 'yogurt' | 'bread' | 'riceball'
  | 'ramen' | 'egg' | 'apple' | 'banana' | 'grape' | 'strawberry' | 'icecream' | 'cake'
  | 'nuts' | 'soda' | 'tea' | 'coffee' | 'honey' | 'cheese' | 'dumpling' | 'biscuit';

export interface InventoryItem {
  id: string;
  name: string;
  icon: FoodIconKey;
  category: FoodCategory;
  quantity: number;
  unit: string;
  purchaseDate: string;
  expiryDate: string;
  storage: Storage;
  note?: string;
  price?: number;
  barcode?: string;
  createdAt: string;
  updatedAt: string;
  finishedAt?: string;
}

export type InventoryStatus = 'finished' | 'expired' | 'expiring' | 'fresh';

export interface BarcodeProduct {
  name: string;
  icon: FoodIconKey;
  category: FoodCategory;
  unit: string;
  brand?: string;
}

export interface Transaction {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  account: string;
  note?: string;
  date: string;
  createdAt: string;
}

export interface WaterLog {
  id: string;
  amount: number;
  at: string;
}

export interface Settings {
  nickname: string;
  waterGoal: number;
  cupSize: number;
  weight?: number;
  expiryReminder: boolean;
  expiryLeadDays: number;
  waterReminder: boolean;
  waterStart: string;
  waterEnd: string;
  waterInterval: number;
  seeded: boolean;
  schemaVersion: number;
}

export interface AppData {
  items: InventoryItem[];
  transactions: Transaction[];
  waterLogs: WaterLog[];
  settings: Settings;
  barcodeCatalog: Record<string, BarcodeProduct>;
}

export type TransactionDraft = Omit<Transaction, 'id' | 'createdAt'>;
export type InventoryDraft = Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'finishedAt'> & { id?: string };
export type IconSource = ImageSourcePropType;
