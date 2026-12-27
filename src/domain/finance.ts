import type { Transaction } from '@/types';
import { daysInMonth, monthKey, toDateKey } from './date';

export interface MonthSummary {
  expense: number;
  income: number;
  balance: number;
}

export function parseAmountToCents(input: string): number | null {
  const normalized = input.trim().replace(/,/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) return null;
  const [whole, fraction = ''] = normalized.split('.');
  const cents = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 9999999999) return null;
  return cents;
}

export function formatMoney(cents: number, options: { symbol?: boolean; decimals?: boolean } = {}) {
  const { symbol = true, decimals = true } = options;
  const negative = cents < 0;
  const absolute = Math.abs(Math.round(cents));
  const whole = Math.floor(absolute / 100);
  const fraction = decimalPart(absolute);
  const wholeText = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const value = decimals ? `${wholeText}.${fraction}` : wholeText;
  return `${negative ? '-' : ''}${symbol ? '¥' : ''}${value}`;
}

export function decimalPart(cents: number) {
  return String(Math.abs(Math.round(cents)) % 100).padStart(2, '0');
}

export function formatAmountInput(cents: number) {
  return (cents / 100).toFixed(2);
}

export function transactionsForMonth(transactions: Transaction[], year: number, monthIndex: number) {
  const prefix = monthKey(year, monthIndex);
  return transactions.filter((item) => item.date.startsWith(prefix));
}

export function summarizeTransactions(transactions: Transaction[]): MonthSummary {
  return transactions.reduce<MonthSummary>((summary, item) => {
    if (item.type === 'expense') summary.expense += item.amount;
    else summary.income += item.amount;
    summary.balance = summary.income - summary.expense;
    return summary;
  }, { expense: 0, income: 0, balance: 0 });
}

export function monthlyExpenseTrend(transactions: Transaction[], year: number, monthIndex: number) {
  const totals = Array.from({ length: daysInMonth(year, monthIndex) }, () => 0);
  for (const item of transactionsForMonth(transactions, year, monthIndex)) {
    if (item.type !== 'expense') continue;
    const day = Number(item.date.slice(8, 10));
    if (day >= 1 && day <= totals.length) totals[day - 1] += item.amount;
  }
  return totals;
}

export interface CategorySlice {
  key: string;
  amount: number;
  count: number;
  percentage: number;
}

export function expenseBreakdown(transactions: Transaction[]): CategorySlice[] {
  const totals = new Map<string, { amount: number; count: number }>();
  let total = 0;
  for (const item of transactions) {
    if (item.type !== 'expense') continue;
    total += item.amount;
    const current = totals.get(item.category) ?? { amount: 0, count: 0 };
    current.amount += item.amount;
    current.count += 1;
    totals.set(item.category, current);
  }
  return Array.from(totals.entries()).map(([key, value]) => ({
    key,
    amount: value.amount,
    count: value.count,
    percentage: total > 0 ? value.amount / total : 0,
  })).sort((a, b) => b.amount - a.amount);
}

export interface DayGroup {
  dateKey: string;
  items: Transaction[];
  expense: number;
  income: number;
}

export function groupTransactionsByDay(transactions: Transaction[]): DayGroup[] {
  const groups = new Map<string, Transaction[]>();
  for (const item of transactions) {
    const list = groups.get(item.date) ?? [];
    list.push(item);
    groups.set(item.date, list);
  }
  return Array.from(groups.entries()).map(([dateKey, items]) => {
    const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      dateKey,
      items: sorted,
      expense: sorted.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0),
      income: sorted.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
    };
  }).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

export function percentChange(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function todayKeyFromIso(iso: string) {
  return toDateKey(new Date(iso));
}
