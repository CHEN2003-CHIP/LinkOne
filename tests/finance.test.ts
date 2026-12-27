import { describe, expect, it } from 'vitest';
import { expenseBreakdown, formatAmountInput, formatMoney, groupTransactionsByDay, monthlyExpenseTrend, parseAmountToCents, percentChange, summarizeTransactions, transactionsForMonth } from '@/domain/finance';
import type { Transaction } from '@/types';

const tx = (id: string, type: Transaction['type'], amount: number, category: string, date: string, createdAt: string, note = ''): Transaction => ({
  id, type, amount, category, date, createdAt, note, account: '微信',
});

const sample: Transaction[] = [
  tx('1', 'expense', 1200, '餐饮', '2026-12-01', '2026-12-01T08:00:00.000Z'),
  tx('2', 'expense', 800, '餐饮', '2026-12-01', '2026-12-01T12:00:00.000Z', '午饭'),
  tx('3', 'expense', 3000, '购物', '2026-12-03', '2026-12-03T09:00:00.000Z'),
  tx('4', 'income', 500000, '工资', '2026-12-05', '2026-12-05T09:00:00.000Z'),
  tx('5', 'expense', 999, '餐饮', '2026-11-30', '2026-11-30T09:00:00.000Z'),
];

describe('money parsing and formatting', () => {
  it('stores decimal yuan exactly as integer cents', () => {
    expect(parseAmountToCents('12.34')).toBe(1234);
    expect(parseAmountToCents('1,234.5')).toBe(123450);
    expect(parseAmountToCents('0.01')).toBe(1);
    expect(parseAmountToCents('12.')).toBe(1200);
  });
  it('rejects invalid, zero, negative and over-precise input', () => {
    expect(parseAmountToCents('')).toBeNull();
    expect(parseAmountToCents('0')).toBeNull();
    expect(parseAmountToCents('-8')).toBeNull();
    expect(parseAmountToCents('1.234')).toBeNull();
    expect(parseAmountToCents('abc')).toBeNull();
  });
  it('formats cents and input values without floating point drift', () => {
    expect(formatMoney(123456)).toBe('¥1,234.56');
    expect(formatMoney(-50)).toBe('-¥0.50');
    expect(formatMoney(680000, { decimals: false })).toBe('¥6,800');
    expect(formatAmountInput(1234)).toBe('12.34');
  });
});

describe('ledger analytics', () => {
  it('summarizes month income, expense and balance', () => {
    const month = transactionsForMonth(sample, 2026, 11);
    expect(summarizeTransactions(month)).toEqual({ expense: 5000, income: 500000, balance: 495000 });
  });
  it('builds a daily expense trend for the full month', () => {
    const trend = monthlyExpenseTrend(sample, 2026, 11);
    expect(trend).toHaveLength(31);
    expect(trend[0]).toBe(2000);
    expect(trend[2]).toBe(3000);
    expect(trend.reduce((sum, value) => sum + value, 0)).toBe(5000);
  });
  it('ranks category share from expense transactions only', () => {
    const slices = expenseBreakdown(transactionsForMonth(sample, 2026, 11));
    expect(slices[0]).toMatchObject({ key: '购物', amount: 3000, count: 1, percentage: 0.6 });
    expect(slices[1]).toMatchObject({ key: '餐饮', amount: 2000, count: 2, percentage: 0.4 });
    expect(slices).toHaveLength(2);
  });
  it('groups records by day in reverse order with daily totals', () => {
    const groups = groupTransactionsByDay(transactionsForMonth(sample, 2026, 11));
    expect(groups[0].dateKey).toBe('2026-12-05');
    expect(groups[1]).toMatchObject({ dateKey: '2026-12-03', expense: 3000, income: 0 });
    expect(groups[2].items[0].id).toBe('2');
    expect(groups[2]).toMatchObject({ expense: 2000, income: 0 });
  });
  it('computes month-over-month percentage safely', () => {
    expect(percentChange(120, 100)).toBe(20);
    expect(percentChange(80, 100)).toBe(-20);
    expect(percentChange(100, 0)).toBeNull();
  });
});

