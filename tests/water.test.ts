import { describe, expect, it } from 'vitest';
import { recommendedWater, recentWaterDays, todayWaterTotal, waterProgress, waterStreak } from '@/domain/water';
import type { WaterLog } from '@/types';

const log = (daysAgo: number, amount: number, index = 0): WaterLog => {
  const date = new Date(2026, 11, 28 - daysAgo, 12, index);
  return { id: `${daysAgo}_${index}`, amount, at: date.toISOString() };
};

describe('water tracking', () => {
  const goal = 1800;
  const logs = [log(0, 300, 1), log(0, 300, 2), log(0, 400, 3), log(1, 1800), log(2, 1900), log(3, 1700), log(4, 2000)];
  it('sums only the requested local day', () => {
    expect(todayWaterTotal(logs, '2026-12-28')).toBe(1000);
    expect(todayWaterTotal(logs, '2026-12-27')).toBe(1800);
  });
  it('clamps visual progress to a full cup while preserving totals elsewhere', () => {
    expect(waterProgress(900, 1800)).toBe(0.5);
    expect(waterProgress(2400, 1800)).toBe(1);
    expect(waterProgress(0, 0)).toBe(0);
  });
  it('does not break a streak while today is still in progress', () => {
    expect(waterStreak(logs, goal, '2026-12-28')).toBe(2);
    expect(waterStreak([...logs, log(0, 800, 4)], goal, '2026-12-28')).toBe(3);
  });
  it('returns seven ordered day summaries ending today', () => {
    const days = recentWaterDays(logs, goal, '2026-12-28');
    expect(days).toHaveLength(7);
    expect(days[0].dateKey).toBe('2026-12-22');
    expect(days[6]).toMatchObject({ dateKey: '2026-12-28', total: 1000, achieved: false, isToday: true });
    expect(days[5]).toMatchObject({ dateKey: '2026-12-27', total: 1800, achieved: true, isToday: false });
  });
  it('recommends a rounded daily goal from body weight', () => {
    expect(recommendedWater(50)).toBe(1500);
    expect(recommendedWater(63)).toBe(1900);
    expect(recommendedWater(0)).toBe(1800);
    expect(recommendedWater(500)).toBe(5000);
  });
});
