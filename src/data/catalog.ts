import { colors } from '@/theme';
import type { BarcodeProduct, FoodCategory, FoodIconKey } from '@/types';

export const FOOD_CATEGORIES: { key: FoodCategory; label: string; glyph: string; color: string; soft: string }[] = [
  { key: 'snack', label: '休闲零食', glyph: 'fast-food-outline', color: colors.peachDeep, soft: colors.peachSoft },
  { key: 'drink', label: '饮料冲调', glyph: 'cafe-outline', color: colors.sky, soft: colors.skySoft },
  { key: 'dairy', label: '乳制品', glyph: 'water-outline', color: colors.mintDeep, soft: colors.mintSoft },
  { key: 'bakery', label: '面包烘焙', glyph: 'restaurant-outline', color: colors.butterDeep, soft: colors.butterSoft },
  { key: 'instant', label: '速食代餐', glyph: 'timer-outline', color: colors.peachDeep, soft: colors.peachSoft },
  { key: 'fruit', label: '水果蔬菜', glyph: 'leaf-outline', color: colors.leaf, soft: colors.leafSoft },
  { key: 'nuts', label: '坚果炒货', glyph: 'ellipse-outline', color: '#B68454', soft: '#F5E7D8' },
  { key: 'sweet', label: '糖巧甜品', glyph: 'heart-outline', color: colors.berry, soft: colors.berrySoft },
  { key: 'meal', label: '方便主食', glyph: 'restaurant-outline', color: colors.warning, soft: colors.warningSoft },
  { key: 'other', label: '其他食物', glyph: 'bag-add-outline', color: colors.lavender, soft: colors.lavenderSoft },
];

export const FOOD_ICONS: { key: FoodIconKey; label: string; category: FoodCategory }[] = [
  { key: 'chips', label: '薯片', category: 'snack' },
  { key: 'biscuit', label: '夹心饼', category: 'snack' },
  { key: 'chocolate', label: '巧克力', category: 'sweet' },
  { key: 'candy', label: '糖果', category: 'sweet' },
  { key: 'cookie', label: '曲奇', category: 'snack' },
  { key: 'nuts', label: '坚果', category: 'nuts' },
  { key: 'milk', label: '牛奶', category: 'dairy' },
  { key: 'yogurt', label: '酸奶', category: 'dairy' },
  { key: 'cheese', label: '奶酪', category: 'dairy' },
  { key: 'bread', label: '吐司', category: 'bakery' },
  { key: 'cake', label: '蛋糕', category: 'bakery' },
  { key: 'riceball', label: '饭团', category: 'meal' },
  { key: 'dumpling', label: '饺子', category: 'meal' },
  { key: 'ramen', label: '拉面', category: 'instant' },
  { key: 'egg', label: '鸡蛋', category: 'other' },
  { key: 'apple', label: '苹果', category: 'fruit' },
  { key: 'banana', label: '香蕉', category: 'fruit' },
  { key: 'grape', label: '葡萄', category: 'fruit' },
  { key: 'strawberry', label: '草莓', category: 'fruit' },
  { key: 'icecream', label: '冰淇淋', category: 'sweet' },
  { key: 'soda', label: '气泡水', category: 'drink' },
  { key: 'tea', label: '茶饮', category: 'drink' },
  { key: 'coffee', label: '咖啡', category: 'drink' },
  { key: 'honey', label: '蜂蜜', category: 'other' },
];

export const UNITS = ['包', '袋', '盒', '瓶', '罐', '个', '片', '份', '杯', '斤'] as const;
export const STORAGES = [
  { key: 'pantry', label: '常温', glyph: 'sunny-outline' },
  { key: 'fridge', label: '冷藏', glyph: 'snow-outline' },
  { key: 'freezer', label: '冷冻', glyph: 'ice-cream-outline' },
] as const;

export interface FoodPreset {
  name: string;
  icon: FoodIconKey;
  category: FoodCategory;
  unit: string;
  defaultDays: number;
  storage?: 'pantry' | 'fridge' | 'freezer';
}

export const FOOD_PRESETS: FoodPreset[] = [
  { name: '海盐薯片', icon: 'chips', category: 'snack', unit: '袋', defaultDays: 60 },
  { name: '草莓夹心饼干', icon: 'biscuit', category: 'snack', unit: '盒', defaultDays: 45 },
  { name: '厚乳酸奶', icon: 'yogurt', category: 'dairy', unit: '瓶', defaultDays: 14, storage: 'fridge' },
  { name: '北海道吐司', icon: 'bread', category: 'bakery', unit: '袋', defaultDays: 7 },
  { name: '纯牛奶', icon: 'milk', category: 'dairy', unit: '盒', defaultDays: 21, storage: 'fridge' },
  { name: '蜂蜜黄油坚果', icon: 'nuts', category: 'nuts', unit: '罐', defaultDays: 120 },
  { name: '白桃气泡水', icon: 'soda', category: 'drink', unit: '罐', defaultDays: 180 },
  { name: '黑巧克力', icon: 'chocolate', category: 'sweet', unit: '盒', defaultDays: 150 },
  { name: '红富士苹果', icon: 'apple', category: 'fruit', unit: '个', defaultDays: 14, storage: 'fridge' },
  { name: '三文鱼饭团', icon: 'riceball', category: 'meal', unit: '个', defaultDays: 3, storage: 'fridge' },
  { name: '鲜鸡蛋', icon: 'egg', category: 'other', unit: '个', defaultDays: 21, storage: 'fridge' },
  { name: '番茄牛肉面', icon: 'ramen', category: 'instant', unit: '盒', defaultDays: 90 },
  { name: '手撕面包', icon: 'bread', category: 'bakery', unit: '袋', defaultDays: 10 },
  { name: '芝士片', icon: 'cheese', category: 'dairy', unit: '片', defaultDays: 30, storage: 'fridge' },
  { name: '速冻水饺', icon: 'dumpling', category: 'meal', unit: '袋', defaultDays: 90, storage: 'freezer' },
  { name: '草莓', icon: 'strawberry', category: 'fruit', unit: '盒', defaultDays: 4, storage: 'fridge' },
];

export const DEFAULT_BARCODE_CATALOG: Record<string, BarcodeProduct> = {
  '6901234567892': { name: '海盐薯片', icon: 'chips', category: 'snack', unit: '袋', brand: '示例离线商品' },
  '6909876543210': { name: '草莓夹心饼干', icon: 'biscuit', category: 'snack', unit: '盒', brand: '示例离线商品' },
  '6923456789012': { name: '厚乳酸奶', icon: 'yogurt', category: 'dairy', unit: '瓶', brand: '示例离线商品' },
  '6934567890129': { name: '蜂蜜黄油坚果', icon: 'nuts', category: 'nuts', unit: '罐', brand: '示例离线商品' },
  '6956789012347': { name: '白桃气泡水', icon: 'soda', category: 'drink', unit: '罐', brand: '示例离线商品' },
  '6945678901234': { name: '黑巧克力', icon: 'chocolate', category: 'sweet', unit: '盒', brand: '示例离线商品' },
  '6920000000011': { name: '纯牛奶', icon: 'milk', category: 'dairy', unit: '盒', brand: '示例离线商品' },
};

export const EXPENSE_CATEGORIES = [
  { key: '餐饮', glyph: 'restaurant-outline', color: '#FF6F2C', soft: '#FFDCC8' },
  { key: '零食', glyph: 'ice-cream-outline', color: '#E94E94', soft: '#FFD7E7' },
  { key: '交通', glyph: 'bus-outline', color: '#168FC7', soft: '#DDF3FF' },
  { key: '购物', glyph: 'bag-handle-outline', color: '#7663EC', soft: '#E9E5FF' },
  { key: '居住', glyph: 'home-outline', color: '#D08A12', soft: '#FFF1B9' },
  { key: '娱乐', glyph: 'game-controller-outline', color: '#E54D8B', soft: '#FFD7E7' },
  { key: '医疗', glyph: 'medkit-outline', color: '#168E83', soft: '#D7F7EF' },
  { key: '学习', glyph: 'book-outline', color: '#478FDD', soft: '#DDE9FF' },
  { key: '人情', glyph: 'gift-outline', color: '#DB6596', soft: '#FFD9EA' },
  { key: '其他', glyph: 'apps-outline', color: '#9A8C82', soft: '#F1ECE7' },
] as const;

export const INCOME_CATEGORIES = [
  { key: '工资', glyph: 'briefcase-outline', color: '#0E9F98', soft: '#DDF6F0' },
  { key: '奖金', glyph: 'trophy-outline', color: '#D08A12', soft: '#FFF1B9' },
  { key: '兼职', glyph: 'brush-outline', color: '#9A85DE', soft: '#E9E5FF' },
  { key: '理财', glyph: 'trending-up-outline', color: '#4C9BD4', soft: '#DDF3FF' },
  { key: '退款', glyph: 'return-down-back-outline', color: '#E28A63', soft: '#FFDCC8' },
  { key: '其他', glyph: 'ellipsis-horizontal-outline', color: '#9A8C82', soft: '#F1ECE7' },
] as const;

export const ACCOUNTS = ['微信', '支付宝', '银行卡', '现金', '其他'] as const;

export function categoryMeta(key: string, type: 'expense' | 'income' = 'expense') {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.find((item) => item.key === key) ?? list[list.length - 1];
}

export function foodCategoryMeta(key: FoodCategory) {
  return FOOD_CATEGORIES.find((item) => item.key === key) ?? FOOD_CATEGORIES[FOOD_CATEGORIES.length - 1];
}

export function iconLabel(key: FoodIconKey) {
  return FOOD_ICONS.find((item) => item.key === key)?.label ?? '食物';
}

