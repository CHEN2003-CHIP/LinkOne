import type { WaterLog } from '@/types';
import { addDays, toDateKey, WEEKDAYS_SHORT } from './date';

export function waterTotalForDate(logs: WaterLog[], dateKey: string) {
  return logs.reduce((total, log) => total + (toDateKey(new Date(log.at)) === dateKey ? log.amount : 0), 0);
}

export function todayWaterTotal(logs: WaterLog[], todayKey: string = toDateKey()) {
  return waterTotalForDate(logs, todayKey);
}

export function waterProgress(total: number, goal: number) {
  if (goal <= 0) return 0;
  return Math.max(0, Math.min(1, total / goal));
}

export interface WaterDay {
  dateKey: string;
  shortLabel: string;
  total: number;
  achieved: boolean;
  isToday: boolean;
}

export function recentWaterDays(logs: WaterLog[], goal: number, todayKey: string = toDateKey(), count = 7): WaterDay[] {
  return Array.from({ length: count }, (_, index) => {
    const dateKey = addDays(todayKey, index - count + 1);
    const total = waterTotalForDate(logs, dateKey);
    const date = new Date(`${dateKey}T12:00:00`);
    return {
      dateKey,
      shortLabel: dateKey === todayKey ? '今' : WEEKDAYS_SHORT[date.getDay()],
      total,
      achieved: total >= goal,
      isToday: dateKey === todayKey,
    };
  });
}

export function waterStreak(logs: WaterLog[], goal: number, todayKey: string = toDateKey()) {
  if (goal <= 0) return 0;
  let cursor = todayKey;
  let streak = 0;
  if (waterTotalForDate(logs, cursor) < goal) {
    cursor = addDays(cursor, -1);
  }
  while (waterTotalForDate(logs, cursor) >= goal) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function recommendedWater(weightKg: number) {
  if (!Number.isFinite(weightKg) || weightKg <= 0) return 1800;
  return Math.max(800, Math.min(5000, Math.round((weightKg * 30) / 100) * 100));
}
