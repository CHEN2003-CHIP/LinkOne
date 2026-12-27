import type { InventoryItem, InventoryStatus, Settings } from '@/types';
import { addDays, daysUntil, parseDateKey, toDateKey } from './date';

export const EXPIRING_THRESHOLD_DAYS = 7;
export const HOME_ALERT_DAYS = 3;

export function inventoryStatus(item: InventoryItem, todayKey: string = toDateKey()): InventoryStatus {
  if (item.finishedAt || item.quantity <= 0) return 'finished';
  const days = daysUntil(item.expiryDate, todayKey);
  if (days < 0) return 'expired';
  if (days <= EXPIRING_THRESHOLD_DAYS) return 'expiring';
  return 'fresh';
}

export function expiryCopy(item: InventoryItem, todayKey: string = toDateKey()) {
  const days = daysUntil(item.expiryDate, todayKey);
  if (days < 0) return `已过期 ${Math.abs(days)} 天`;
  if (days === 0) return '今天到期';
  if (days === 1) return '明天到期';
  return `还有 ${days} 天`;
}

export function statusCopy(status: InventoryStatus) {
  switch (status) {
    case 'expired': return '已过期';
    case 'expiring': return '快到期';
    case 'finished': return '已吃完';
    default: return '新鲜';
  }
}

export function activeItems(items: InventoryItem[]) {
  return items.filter((item) => !item.finishedAt && item.quantity > 0);
}

export function finishedItems(items: InventoryItem[]) {
  return items.filter((item) => Boolean(item.finishedAt) || item.quantity <= 0);
}

export function sortByExpiry(items: InventoryItem[]) {
  const rank: Record<InventoryStatus, number> = { expired: 0, expiring: 1, fresh: 2, finished: 3 };
  return [...items].sort((a, b) => {
    const byRank = rank[inventoryStatus(a)] - rank[inventoryStatus(b)];
    if (byRank !== 0) return byRank;
    const byDate = a.expiryDate.localeCompare(b.expiryDate);
    if (byDate !== 0) return byDate;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function urgentItems(items: InventoryItem[], todayKey: string = toDateKey()) {
  return sortByExpiry(activeItems(items)).filter((item) => {
    const days = daysUntil(item.expiryDate, todayKey);
    return days <= HOME_ALERT_DAYS;
  });
}

export function expiringCount(items: InventoryItem[], todayKey: string = toDateKey()) {
  return activeItems(items).filter((item) => {
    const days = daysUntil(item.expiryDate, todayKey);
    return days <= EXPIRING_THRESHOLD_DAYS;
  }).length;
}

export function expiryLeadOffsets(leadDays: number) {
  const safeLead = Math.max(0, Math.min(30, Math.round(leadDays)));
  return Array.from(new Set([safeLead, 7, 3, 1, 0].filter((value) => value <= safeLead || value === 0))).sort((a, b) => b - a);
}

export interface ReminderMoment {
  itemId: string;
  itemName: string;
  offsetDays: number;
  date: Date;
}

export function itemReminderMoments(item: InventoryItem, leadDays: number, now: Date = new Date()): ReminderMoment[] {
  if (item.finishedAt || item.quantity <= 0) return [];
  return expiryLeadOffsets(leadDays).map((offsetDays) => {
    const targetKey = addDays(item.expiryDate, -offsetDays);
    const target = parseDateKey(targetKey);
    target.setHours(9, 0, 0, 0);
    return { itemId: item.id, itemName: item.name, offsetDays, date: target };
  }).filter((moment) => moment.date.getTime() > now.getTime());
}

export function waterReminderHours(settings: Pick<Settings, 'waterStart' | 'waterEnd' | 'waterInterval'>) {
  const [startHour, startMinute] = settings.waterStart.split(':').map(Number);
  const [endHour, endMinute] = settings.waterEnd.split(':').map(Number);
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  const interval = Math.max(1, settings.waterInterval) * 60;
  if (end < start) return [];
  const hours: { hour: number; minute: number }[] = [];
  for (let minute = start; minute <= end; minute += interval) {
    hours.push({ hour: Math.floor(minute / 60), minute: minute % 60 });
  }
  return hours;
}
