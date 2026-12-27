import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, daysUntil, toDateKey } from '@/domain/date';
import { expiryCopy, expiryLeadOffsets, inventoryStatus, itemReminderMoments, sortByExpiry, urgentItems, waterReminderHours } from '@/domain/inventory';
import type { InventoryItem } from '@/types';

const make = (id: string, expiryDate: string, quantity = 1, finished = false): InventoryItem => ({
  id, name: `食物${id}`, icon: 'cookie', category: 'snack', quantity, unit: '包', purchaseDate: '2026-12-01', expiryDate, storage: 'pantry', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', finishedAt: finished ? '2026-12-02T00:00:00.000Z' : undefined,
});

describe('date keys', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(daysUntil('2026-12-28', '2026-12-28')).toBe(0);
    expect(toDateKey(new Date(2026, 0, 5, 12))).toBe('2026-01-05');
  });
});

describe('inventory status and ordering', () => {
  const today = '2026-12-28';
  it('classifies expired, expiring, fresh and finished food', () => {
    expect(inventoryStatus(make('a', '2026-12-27'), today)).toBe('expired');
    expect(inventoryStatus(make('b', '2026-12-28'), today)).toBe('expiring');
    expect(inventoryStatus(make('c', '2027-01-04'), today)).toBe('expiring');
    expect(inventoryStatus(make('d', '2027-01-05'), today)).toBe('fresh');
    expect(inventoryStatus(make('e', '2027-02-01', 0), today)).toBe('finished');
  });
  it('describes remaining days in friendly language', () => {
    expect(expiryCopy(make('a', '2026-12-26'), today)).toBe('已过期 2 天');
    expect(expiryCopy(make('b', '2026-12-28'), today)).toBe('今天到期');
    expect(expiryCopy(make('c', '2026-12-29'), today)).toBe('明天到期');
    expect(expiryCopy(make('d', '2027-01-02'), today)).toBe('还有 5 天');
  });
  it('sorts urgent stock first and excludes finished items from active alerts', () => {
    const list = [make('fresh', '2027-02-01'), make('done', '2026-12-20', 0), make('today', '2026-12-28'), make('expired', '2026-12-26')];
    expect(sortByExpiry(list).map((item) => item.id)).toEqual(['expired', 'today', 'fresh', 'done']);
    expect(urgentItems(list, today).map((item) => item.id)).toEqual(['expired', 'today']);
  });
});

describe('local reminder planning', () => {
  it('keeps 7/3/1/0 offsets and honours custom lead limits', () => {
    expect(expiryLeadOffsets(7)).toEqual([7, 3, 1, 0]);
    expect(expiryLeadOffsets(2)).toEqual([2, 1, 0]);
    expect(expiryLeadOffsets(10)).toEqual([10, 7, 3, 1, 0]);
  });
  it('schedules at 09:00 local time only in the future', () => {
    const now = new Date(2026, 11, 28, 10, 0, 0);
    const moments = itemReminderMoments(make('a', '2026-12-30'), 3, now);
    expect(moments.map((moment) => moment.offsetDays)).toEqual([1, 0]);
    expect(moments.every((moment) => moment.date.getHours() === 9 && moment.date.getMinutes() === 0)).toBe(true);
    expect(moments.every((moment) => moment.date.getTime() > now.getTime())).toBe(true);
  });
  it('does not remind for finished food', () => {
    expect(itemReminderMoments(make('a', '2027-01-01', 0, true), 7, new Date(2026, 11, 28))).toEqual([]);
  });
  it('builds water reminder slots within the wake window', () => {
    expect(waterReminderHours({ waterStart: '09:00', waterEnd: '21:00', waterInterval: 2 }).map((slot) => slot.hour)).toEqual([9, 11, 13, 15, 17, 19, 21]);
    expect(waterReminderHours({ waterStart: '10:00', waterEnd: '13:00', waterInterval: 1 }).map((slot) => slot.hour)).toEqual([10, 11, 12, 13]);
    expect(waterReminderHours({ waterStart: '20:00', waterEnd: '09:00', waterInterval: 2 })).toEqual([]);
  });
});

