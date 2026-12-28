import { DEFAULT_BARCODE_CATALOG } from '@/data/catalog';
import type { AppData, FoodCategory, FoodIconKey, InventoryItem, Settings, Transaction, WaterLog } from '@/types';
import { addDays, parseDateKey, toDateKey } from '@/domain/date';

export const SETTINGS_SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  nickname: '妥妥',
  waterGoal: 1800,
  cupSize: 300,
  weight: 50,
  expiryReminder: true,
  expiryLeadDays: 7,
  waterReminder: true,
  waterStart: '09:00',
  waterEnd: '21:00',
  waterInterval: 2,
  seeded: true,
  schemaVersion: SETTINGS_SCHEMA_VERSION,
};

function atLocalTime(dateKey: string, hours: number, minutes: number) {
  const date = parseDateKey(dateKey);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function inventorySeed(now: Date): InventoryItem[] {
  const today = toDateKey(now);
  const nowIso = now.toISOString();
  const make = (
    index: number,
    name: string,
    icon: FoodIconKey,
    category: FoodCategory,
    quantity: number,
    unit: string,
    expiryOffset: number,
    options: Partial<InventoryItem> = {},
  ): InventoryItem => {
    const purchaseDate = addDays(today, expiryOffset > 30 ? -8 : -3);
    return {
      id: `seed_food_${index}`,
      name,
      icon,
      category,
      quantity,
      unit,
      purchaseDate,
      expiryDate: addDays(today, expiryOffset),
      storage: 'pantry',
      createdAt: new Date(now.getTime() - index * 7 * 60000).toISOString(),
      updatedAt: nowIso,
      ...options,
    };
  };

  return [
    make(1, '北海道吐司', 'bread', 'bakery', 1, '袋', 1, { price: 1290, note: '早餐做三明治' }),
    make(2, '草莓夹心饼干', 'biscuit', 'snack', 1, '盒', 2, { price: 1880, barcode: '6909876543210' }),
    make(3, '厚乳酸奶', 'yogurt', 'dairy', 3, '瓶', 3, { price: 1680, storage: 'fridge', barcode: '6923456789012', note: '冷藏，开盖后尽快喝' }),
    make(4, '红富士苹果', 'apple', 'fruit', 4, '个', 5, { price: 1590, storage: 'fridge' }),
    make(5, '海盐薯片', 'chips', 'snack', 2, '袋', 6, { price: 1390, barcode: '6901234567892' }),
    make(6, '蜂蜜黄油坚果', 'nuts', 'nuts', 1, '罐', 18, { price: 2990, barcode: '6934567890129' }),
    make(7, '白桃气泡水', 'soda', 'drink', 6, '罐', 40, { price: 2390, barcode: '6956789012347' }),
    make(8, '黑巧克力', 'chocolate', 'sweet', 2, '盒', 75, { price: 3280, barcode: '6945678901234' }),
    make(9, '海苔脆片', 'chips', 'snack', 0, '袋', 40, { finishedAt: new Date(now.getTime() - 26 * 3600000).toISOString(), note: '已经吃完啦' }),
    make(10, '燕麦奶', 'milk', 'drink', 0, '盒', 30, { finishedAt: new Date(now.getTime() - 3 * 86400000).toISOString(), storage: 'fridge' }),
  ];
}

function transactionSeed(now: Date): Transaction[] {
  const today = toDateKey(now);
  const rows: [number, 'expense' | 'income', number, string, string, string][] = [
    [0, 'expense', 850, '餐饮', '微信', '早餐饭团'],
    [0, 'expense', 2590, '零食', '支付宝', '周末补货小零食'],
    [1, 'expense', 2800, '餐饮', '微信', '拿铁和可颂'],
    [1, 'expense', 600, '交通', '支付宝', '地铁通勤'],
    [2, 'expense', 3650, '餐饮', '微信', '晚餐'],
    [3, 'expense', 1680, '零食', '支付宝', '厚乳酸奶'],
    [4, 'expense', 4500, '娱乐', '微信', '电影票'],
    [5, 'expense', 8650, '购物', '银行卡', '超市采购'],
    [7, 'expense', 2480, '餐饮', '微信', '午餐'],
    [8, 'expense', 2990, '零食', '支付宝', '草莓'],
    [9, 'expense', 3990, '学习', '银行卡', '笔记本'],
    [10, 'expense', 1800, '餐饮', '微信', '下午茶'],
    [11, 'expense', 2450, '医疗', '支付宝', '药店'],
    [12, 'income', 680000, '工资', '银行卡', '本月兼职工资'],
    [13, 'expense', 15600, '餐饮', '微信', '朋友聚餐'],
    [14, 'expense', 3290, '购物', '支付宝', '手机壳'],
    [15, 'expense', 1290, '餐饮', '微信', '手撕面包'],
    [16, 'expense', 3580, '零食', '支付宝', '水果'],
    [17, 'expense', 12640, '居住', '银行卡', '水电燃气'],
    [19, 'expense', 5890, '学习', '微信', '一本书'],
    [20, 'expense', 6800, '娱乐', '银行卡', '周末看展'],
    [21, 'expense', 8800, '人情', '微信', '给朋友的小礼物'],
    [22, 'expense', 1350, '餐饮', '支付宝', '早餐'],
    [23, 'expense', 1800, '交通', '支付宝', '打车'],
    [24, 'income', 4600, '退款', '支付宝', '订单退款'],
    [25, 'expense', 3880, '零食', '微信', '追剧零食'],
  ];
  return rows.map(([offset, type, amount, category, account, note], index) => {
    const date = addDays(today, -offset);
    const hour = 8 + ((index * 3) % 12);
    const minute = (index * 11) % 60;
    return {
      id: `seed_bill_${index + 1}`,
      type,
      amount,
      category,
      account,
      note,
      date,
      createdAt: atLocalTime(date, hour, minute),
    };
  });
}

function waterSeed(now: Date): WaterLog[] {
  const today = toDateKey(now);
  const logs: WaterLog[] = [];
  const todayAmounts = [250, 300, 350];
  const minutesAgo = [250, 140, 46];
  todayAmounts.forEach((amount, index) => {
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 1, 0, 0).getTime();
    const timestamp = Math.max(startOfToday, now.getTime() - minutesAgo[index] * 60000);
    logs.push({ id: `seed_water_today_${index}`, amount, at: new Date(timestamp).toISOString() });
  });
  const history = [1850, 1880, 2050, 1820, 1900, 1800];
  history.forEach((total, index) => {
    const daysAgo = 6 - index;
    const dateKey = addDays(today, -daysAgo);
    const parts = [Math.round(total * 0.22), Math.round(total * 0.26), Math.round(total * 0.28)];
    parts.push(total - parts.reduce((sum, value) => sum + value, 0));
    const hours = [8, 11, 14, 18];
    parts.forEach((amount, partIndex) => {
      logs.push({ id: `seed_water_${daysAgo}_${partIndex}`, amount, at: atLocalTime(dateKey, hours[partIndex], partIndex * 9) });
    });
  });
  return logs;
}

export function makeSeedData(now: Date = new Date()): AppData {
  return {
    items: inventorySeed(now),
    transactions: transactionSeed(now),
    waterLogs: waterSeed(now),
    settings: { ...DEFAULT_SETTINGS },
    barcodeCatalog: { ...DEFAULT_BARCODE_CATALOG },
  };
}

export function makeEmptyData(): AppData {
  return {
    items: [],
    transactions: [],
    waterLogs: [],
    settings: { ...DEFAULT_SETTINGS, seeded: false },
    barcodeCatalog: { ...DEFAULT_BARCODE_CATALOG },
  };
}

export function makeId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}



